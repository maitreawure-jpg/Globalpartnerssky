import { useState } from 'react';
import { Link, useLocation, useParams, useSearch } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, PencilLine, Send, XCircle, Trash2, Info } from 'lucide-react';
import {
  useGetApplication, useUpdateApplicationStatus, useDeleteApplication,
  getGetApplicationQueryKey, getListApplicationsQueryKey, type Profile,
} from '@workspace/api-client-react';
import { Protected, isStaff } from '@/components/Guards';
import { Skel, ErrorState } from '@/components/States';
import { StatusBadge, Timeline, Messages, Documents, useRefreshCase } from '@/components/CaseParts';
import { CLOSED, STATUS, eur, fmtDate, errMsg, errStatus } from '@/lib/format';
import { useMeta } from '@/lib/meta';
import NotFound from '@/pages/not-found';

export default function ClientCase() {
  useMeta('La mia richiesta — Globalpartnersky');
  return <Protected gateTitle="Accedi per consultare questa richiesta">{(me) => <CaseView me={me} />}</Protected>;
}

function CaseView({ me }: { me: Profile }) {
  const { id = '' } = useParams<{ id: string }>();
  const search = useSearch();
  const justSent = new URLSearchParams(search).get('envoye') === '1';
  const [, nav] = useLocation();
  const qc = useQueryClient();
  const q = useGetApplication(id, { query: { queryKey: getGetApplicationQueryKey(id), refetchInterval: 20_000 } });
  const setStatus = useUpdateApplicationStatus();
  const del = useDeleteApplication();
  const refresh = useRefreshCase(id);
  const [confirm, setConfirm] = useState<'cancel' | 'delete' | null>(null);

  if (q.isLoading) return <section className="section"><div className="container"><Skel lines={8} tall /></div></section>;
  if (q.isError) {
    if (errStatus(q.error) === 404) return <NotFound />;
    return <section className="section"><div className="container narrow"><ErrorState error={q.error} onRetry={() => q.refetch()} title="Impossibile accedere alla richiesta" /></div></section>;
  }
  const d = q.data!;
  const a = d.application;
  const own = a.ownerId === me.id;
  const closed = CLOSED.includes(a.status);
  const isDraft = a.status === 'draft';

  return (
    <>
      <section className="case-hero">
        <div className="container">
          <Link href="/espace-client" className="back-link light"><ArrowLeft size={15} /> Le mie richieste</Link>
          <div className="case-hero-row">
            <div>
              <span className="ref light" data-testid="text-reference">{a.reference}</span>
              <h1>{a.product}</h1>
              <p className="case-amt light">{eur.format(a.amount)} <span>{a.months ? `/ ${a.months} mesi` : 'richiesta'}</span></p>
            </div>
            <StatusBadge status={a.status} />
          </div>
          {!own && isStaff(me) && <p className="notice soft dark"><Info size={16} /> Stai visualizzando questa richiesta come membro del team. <Link href={`/equipe/dossiers/${a.id}`}>Apri la vista team</Link></p>}
        </div>
      </section>

      <section className="section slim-top">
        <div className="container">
          {justSent && a.status === 'submitted' && (
            <div className="notice ok" role="status" data-testid="notice-sent"><CheckCircle2 size={22} /><div><strong>Richiesta inviata al team.</strong><p>Verrà esaminata a breve. Riceverai aggiornamenti qui, nella conversazione e nella cronologia. Questo invio non è un'offerta di credito.</p></div></div>
          )}
          <div className={`status-panel tone-${STATUS[a.status].tone}`} data-testid="text-status-explain">
            <strong>{STATUS[a.status].label}</strong>
            <p>{STATUS[a.status].client}</p>
            <div className="status-actions">
              {isDraft && own && <>
                <Link href={`/demande-credit?edit=${a.id}`} className="btn-line" data-testid="link-edit-draft"><PencilLine size={15} /> Modifica</Link>
                <Link href={`/demande-credit?edit=${a.id}&etape=envoi`} className="btn-solid" data-testid="link-submit-draft"><Send size={15} /> Controlla e invia</Link>
              </>}
              {!closed && own && !isDraft && confirm !== 'cancel' && <button type="button" className="btn-line" onClick={() => setConfirm('cancel')} data-testid="button-cancel-application"><XCircle size={15} /> Annulla la richiesta</button>}
              {isDraft && own && confirm !== 'delete' && <button type="button" className="link-danger" onClick={() => setConfirm('delete')} data-testid="button-delete-application"><Trash2 size={14} /> Elimina la bozza</button>}
            </div>
            {confirm === 'cancel' && (
              <div className="confirm-box" role="alertdialog" aria-label="Conferma l'annullamento">
                <p>Vuoi annullare questa richiesta? Il team interromperà la valutazione. L'operazione è definitiva; puoi inviare una nuova richiesta.</p>
                <button type="button" className="btn-danger" disabled={setStatus.isPending} data-testid="button-confirm-cancel"
                  onClick={() => setStatus.mutate({ id: a.id, data: { status: 'cancelled', reason: "Richiesta annullata dal cliente" } }, { onSuccess: () => { setConfirm(null); refresh(); } })}>
                  {setStatus.isPending ? 'Annullamento…' : "Sì, annulla"}</button>
                <button type="button" className="btn-line" onClick={() => setConfirm(null)}>Mantieni la richiesta</button>
                {setStatus.isError && <p className="form-error">{errMsg(setStatus.error)}</p>}
              </div>
            )}
            {confirm === 'delete' && (
              <div className="confirm-box" role="alertdialog" aria-label="Conferma l'eliminazione">
                <p>Vuoi eliminare definitivamente questa bozza e i relativi allegati?</p>
                <button type="button" className="btn-danger" disabled={del.isPending} data-testid="button-confirm-delete"
                  onClick={() => del.mutate({ id: a.id }, { onSuccess: () => { qc.invalidateQueries({ queryKey: getListApplicationsQueryKey() }); nav('/espace-client'); } })}>
                  {del.isPending ? 'Eliminazione…' : 'Elimina'}</button>
                <button type="button" className="btn-line" onClick={() => setConfirm(null)}>Annulla</button>
                {del.isError && <p className="form-error">{errMsg(del.error)}</p>}
              </div>
            )}
          </div>

          <div className="case-grid">
            <div className="case-col">
              <article className="panel">
                <h2>Messaggi</h2>
                <Messages appId={a.id} messages={d.messages} staff={false} canWrite={a.status !== 'cancelled'} />
              </article>
              <article className="panel">
                <h2>Allegati</h2>
                <Documents appId={a.id} documents={d.documents} canUpload={own && !closed} canDelete={own && !closed} />
              </article>
            </div>
            <div className="case-col">
              <article className="panel">
                <h2>La mia richiesta</h2>
                <dl className="kv" data-testid="list-application-details">
                  <div><dt>Progetto</dt><dd>{a.product}</dd></div>
                  <div><dt>Importo</dt><dd>{eur.format(a.amount)}</dd></div>
                  <div><dt>Durata</dt><dd>{a.months ? `${a.months} mesi` : 'Non indicata nel modulo'}</dd></div>
                  <div><dt>Nome</dt><dd>{a.applicantName || `${a.firstName} ${a.lastName ?? ''}`.trim()}</dd></div>
                  <div><dt>Telefono</dt><dd>{a.phone}</dd></div>
                  <div><dt>E-mail</dt><dd>{a.email}</dd></div>
                  <div><dt>Reddito mensile</dt><dd>{eur.format(a.income)}</dd></div>
                  <div><dt>Spese mensili</dt><dd>{a.charges == null ? 'Non indicate nel modulo' : eur.format(a.charges)}</dd></div>
                  <div><dt>Situazione lavorativa</dt><dd>{a.employment}</dd></div>
                  <div><dt>Abitazione</dt><dd>{a.housing || 'Non indicata nel modulo'}</dd></div>
                  {a.loanType && <div><dt>Tipo di prestito</dt><dd>{a.loanType === 'personal' ? 'Prestito personale' : 'Prestito aziendale'}</dd></div>}
                  {a.jobTitle && <div><dt>Professione</dt><dd>{a.jobTitle}</dd></div>}
                  {a.location && <div><dt>Località</dt><dd>{a.location}</dd></div>}
                  {a.salaryMethod && <div><dt>Metodo di accredito dello stipendio</dt><dd>{a.salaryMethod === 'bank_transfer' ? 'Bonifico bancario' : 'Altro metodo'}</dd></div>}
                  <div><dt>Creata</dt><dd>{fmtDate(a.createdAt)}</dd></div>
                </dl>
              </article>
              <article className="panel">
                <h2>Cronologia</h2>
                <Timeline events={d.events} />
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
