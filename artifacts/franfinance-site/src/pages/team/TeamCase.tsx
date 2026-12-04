import { useEffect, useState } from 'react';
import { Link, useParams } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, AlertTriangle, Check } from 'lucide-react';
import {
  useGetApplication, useUpdateApplicationStatus, getGetApplicationQueryKey, getGetTeamSummaryQueryKey,
  type ApplicationStatus, type Profile,
} from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { Skel, ErrorState } from '@/components/States';
import { StatusBadge, Timeline, Messages, Documents, useRefreshCase } from '@/components/CaseParts';
import { TeamShell } from '@/pages/team/TeamShell';
import { STATUS, STATUS_ORDER, eur, fmtDateTime, errMsg, errStatus } from '@/lib/format';
import { useMeta } from '@/lib/meta';
import NotFound from '@/pages/not-found';

export default function TeamCase() {
  useMeta("Team · Richiesta — Globalpartnersky");
  return <Protected level="staff">{(me) => <View me={me} />}</Protected>;
}

function View({ me }: { me: Profile }) {
  const { id = '' } = useParams<{ id: string }>();
  const q = useGetApplication(id, { query: { queryKey: getGetApplicationQueryKey(id), refetchInterval: 20_000 } });
  const upd = useUpdateApplicationStatus();
  const refresh = useRefreshCase(id);
  const qc = useQueryClient();
  const [next, setNext] = useState<ApplicationStatus | ''>('');
  const [reason, setReason] = useState('');
  const [done, setDone] = useState(false);
  const cur = q.data?.application.status;
  useEffect(() => { if (cur) setNext(cur); }, [cur]);

  if (q.isLoading) return <TeamShell me={me} title="Richiesta"><Skel lines={8} tall /></TeamShell>;
  if (q.isError) {
    if (errStatus(q.error) === 404) return <NotFound />;
    return <TeamShell me={me} title="Richiesta"><ErrorState error={q.error} onRetry={() => q.refetch()} /></TeamShell>;
  }
  const d = q.data!;
  const a = d.application;
  const ratio = a.charges != null && a.income > 0 ? (a.charges / a.income) * 100 : null;
  const statusOptions = STATUS_ORDER.filter((s) => s !== 'draft' || a.status === 'draft');

  const apply = () => {
    if (!next || next === a.status) return;
    upd.mutate({ id: a.id, data: { status: next, ...(reason.trim() ? { reason: reason.trim() } : {}) } }, {
      onSuccess: () => { setReason(''); setDone(true); refresh(); qc.invalidateQueries({ queryKey: getGetTeamSummaryQueryKey() }); window.setTimeout(() => setDone(false), 2500); },
    });
  };

  return (
    <TeamShell me={me} title={a.applicantName || `${a.firstName} ${a.lastName ?? ''}`.trim()} sub={`${a.reference} · ${a.product} · ${eur.format(a.amount)}${a.months ? ` / ${a.months} mesi` : ''}`}
      actions={<Link href="/equipe" className="btn-line"><ArrowLeft size={15} /> Tutte le richieste</Link>}>
      <div className="case-grid team-case">
        <div className="case-col">
          <article className="panel decision">
            <div className="panel-head"><h2>Decisione e stato</h2><StatusBadge status={a.status} /></div>
            {a.status === 'draft' ? (
              <p className="fine">Bozza del cliente non ancora inviata: non è ancora in fase di valutazione.</p>
            ) : (
              <>
                <div className="form-row">
                  <label className="f"><span>Nuovo stato</span>
                    <select value={next} onChange={(e) => setNext(e.target.value as ApplicationStatus)} data-testid="select-new-status">
                      {statusOptions.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
                    </select>
                  </label>
                  <label className="f"><span>Motivo (visibile nella cronologia)</span>
                    <input value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} placeholder="Ad esempio, buste paga mancanti" data-testid="input-status-reason" />
                  </label>
                </div>
                {next === 'approved' && (
                  <div className="notice warn"><AlertTriangle size={18} /><p><b>“Valutazione positiva”</b> significa che il team ritiene la richiesta accettabile. Non è un contratto di credito né un impegno a finanziare; non viene erogata alcuna somma.</p></div>
                )}
                <div className="row-actions">
                  <button type="button" className="button button-red sm" onClick={apply} disabled={upd.isPending || !next || next === a.status} data-testid="button-apply-status">
                    {upd.isPending ? "Aggiornamento…" : "Aggiorna lo stato"}
                  </button>
                  {done && <span className="saved" role="status"><Check size={16} /> Stato aggiornato</span>}
                </div>
                {upd.isError && <p className="form-error" role="alert">{errMsg(upd.error)}</p>}
              </>
            )}
          </article>
          <article className="panel">
            <h2>Messaggi e note interne</h2>
            <Messages appId={a.id} messages={d.messages} staff canWrite />
          </article>
        </div>
        <div className="case-col">
          <article className="panel">
            <h2>Profilo dichiarato</h2>
            <dl className="kv">
              <div><dt>E-mail</dt><dd>{a.email}</dd></div>
              <div><dt>Telefono</dt><dd>{a.phone}</dd></div>
              <div><dt>Reddito mensile</dt><dd>{eur.format(a.income)}</dd></div>
              <div><dt>Spese mensili</dt><dd>{a.charges == null ? 'Non indicate nel modulo' : eur.format(a.charges)}</dd></div>
              <div><dt>Spese / reddito</dt><dd>{ratio === null ? '—' : `${ratio.toFixed(1).replace('.', ',')} %`}</dd></div>
              <div><dt>Situazione lavorativa</dt><dd>{a.employment}</dd></div>
              <div><dt>Abitazione</dt><dd>{a.housing || 'Non indicata nel modulo'}</dd></div>
              {a.months != null && <div><dt>Durata</dt><dd>{a.months} mesi</dd></div>}
              {a.loanType && <div><dt>Tipo di prestito</dt><dd>{a.loanType === 'personal' ? 'Prestito personale' : 'Prestito aziendale'}</dd></div>}
              {a.jobTitle && <div><dt>Professione</dt><dd>{a.jobTitle}</dd></div>}
              {a.location && <div><dt>Località</dt><dd>{a.location}</dd></div>}
              {a.salaryMethod && <div><dt>Metodo di accredito dello stipendio</dt><dd>{a.salaryMethod === 'bank_transfer' ? 'Bonifico bancario' : 'Altro metodo'}</dd></div>}
              <div><dt>Creata</dt><dd>{fmtDateTime(a.createdAt)}</dd></div>
              <div><dt>Aggiornata</dt><dd>{fmtDateTime(a.updatedAt)}</dd></div>
            </dl>
          </article>
          <article className="panel">
            <h2>Allegati</h2>
            <Documents appId={a.id} documents={d.documents} canUpload={false} canDelete />
          </article>
          <article className="panel">
            <h2>Cronologia</h2>
            <Timeline events={d.events} />
          </article>
        </div>
      </div>
    </TeamShell>
  );
}
