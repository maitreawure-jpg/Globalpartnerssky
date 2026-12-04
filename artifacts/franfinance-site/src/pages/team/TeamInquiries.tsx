import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Inbox, Mail, Phone } from 'lucide-react';
import { useListInquiries, useUpdateInquiry, getListInquiriesQueryKey, getGetTeamSummaryQueryKey, type InquiryStatus, type Profile } from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { Skel, ErrorState, Empty } from '@/components/States';
import { TeamShell } from '@/pages/team/TeamShell';
import { fmtDateTime, errMsg } from '@/lib/format';
import { useMeta } from '@/lib/meta';

const KIND: Record<string, string> = { contact: "Contatti", callback: "Richiamata", complaint: "Reclamo", unsubscribe: "Disiscrizione", insurance: "Assicurazione", cashback: "Programma precedente" };
const ST: Record<InquiryStatus, string> = { new: "Nuova", processing: "In corso", done: "Completata" };

export default function TeamInquiries() {
  useMeta("Team · Messaggi in arrivo — Globalpartnersky");
  return <Protected level="staff">{(me) => <Queue me={me} />}</Protected>;
}

function Queue({ me }: { me: Profile }) {
  const list = useListInquiries({ query: { queryKey: getListInquiriesQueryKey(), refetchInterval: 30_000 } });
  const upd = useUpdateInquiry();
  const qc = useQueryClient();
  const [st, setSt] = useState<InquiryStatus | ''>('new');
  const [kind, setKind] = useState('');
  const all = list.data ?? [];
  const items = all.filter((i) => (!st || i.status === st) && (!kind || i.kind === kind)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const count = (s: InquiryStatus) => all.filter((i) => i.status === s).length;

  const change = (id: string, status: InquiryStatus) => upd.mutate({ id, data: { status } }, {
    onSuccess: () => { qc.invalidateQueries({ queryKey: getListInquiriesQueryKey() }); qc.invalidateQueries({ queryKey: getGetTeamSummaryQueryKey() }); },
  });

  return (
    <TeamShell me={me} title="Messaggi in arrivo" sub="Messaggi di contatto, richieste di richiamata, reclami, disiscrizioni e domande assicurative ricevuti tramite il sito.">
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Stato">
          {(['new', 'processing', 'done'] as InquiryStatus[]).map((s) => (
            <button key={s} type="button" className={`chip${st === s ? ' is-on' : ''}`} aria-pressed={st === s} onClick={() => setSt(s)} data-testid={`chip-inquiry-${s}`}>{ST[s]} <b>{count(s)}</b></button>
          ))}
          <button type="button" className={`chip${st === '' ? ' is-on' : ''}`} onClick={() => setSt('')} data-testid="chip-inquiry-all">Tutte<b>{all.length}</b></button>
        </div>
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Tipo" data-testid="select-inquiry-kind">
          <option value="">Tutti i tipi</option>
          {Object.entries(KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      {upd.isError && <p className="form-error" role="alert">{errMsg(upd.error)}</p>}
      {list.isLoading ? <Skel lines={6} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
        : items.length === 0 ? <Empty icon={<Inbox size={22} />} title="Coda vuota">Nessun messaggio corrisponde a questi filtri.</Empty>
        : (
          <ul className="inq-list">
            {items.map((i) => (
              <li key={i.id} className={`inq st-${i.status}`} data-testid={`inquiry-${i.id}`}>
                <div className="inq-head">
                  <span className={`badge kind-${i.kind}`}>{KIND[i.kind] ?? i.kind}</span>
                  <span className="mono">{i.reference}</span>
                  <time>{fmtDateTime(i.createdAt)}</time>
                </div>
                <strong>{i.name}</strong>
                <p className="inq-contact"><Mail size={13} /> <a href={`mailto:${i.email}`}>{i.email}</a>{i.phone && <><Phone size={13} /> <a href={`tel:${i.phone}`}>{i.phone}</a></>}</p>
                <p className="inq-msg">{i.message}</p>
                <Link href={`/equipe/messages/${i.id}`} className="mini-link strong" data-testid={`link-inquiry-thread-${i.id}`}>Apri conversazione</Link>
                <div className="seg" role="group" aria-label="Modifica stato">
                  {(['new', 'processing', 'done'] as InquiryStatus[]).map((s) => (
                    <button key={s} type="button" className={i.status === s ? 'is-on' : ''} aria-pressed={i.status === s} disabled={upd.isPending || i.status === s}
                      onClick={() => change(i.id, s)} data-testid={`button-inquiry-${i.id}-${s}`}>{ST[s]}</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
    </TeamShell>
  );
}
