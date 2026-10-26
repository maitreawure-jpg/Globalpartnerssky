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
  useMeta('Mon dossier — Globalpartnersky');
  return <Protected gateTitle="Connectez-vous pour voir ce dossier">{(me) => <CaseView me={me} />}</Protected>;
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
    return <section className="section"><div className="container narrow"><ErrorState error={q.error} onRetry={() => q.refetch()} title="Dossier inaccessible" /></div></section>;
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
          <Link href="/espace-client" className="back-link light"><ArrowLeft size={15} /> Mes demandes</Link>
          <div className="case-hero-row">
            <div>
              <span className="ref light" data-testid="text-reference">{a.reference}</span>
              <h1>{a.product}</h1>
              <p className="case-amt light">{eur.format(a.amount)} <span>sur {a.months} mois</span></p>
            </div>
            <StatusBadge status={a.status} />
          </div>
          {!own && isStaff(me) && <p className="notice soft dark"><Info size={16} /> Vous consultez ce dossier en tant que membre de l’équipe. <Link href={`/equipe/dossiers/${a.id}`}>Ouvrir la vue équipe</Link></p>}
        </div>
      </section>

      <section className="section slim-top">
        <div className="container">
          {justSent && a.status === 'submitted' && (
            <div className="notice ok" role="status" data-testid="notice-sent"><CheckCircle2 size={22} /><div><strong>Demande envoyée à l’équipe.</strong><p>Elle sera étudiée prochainement. Vous serez informé ici, dans le fil des messages et l’historique. Cet envoi ne constitue pas une offre de crédit.</p></div></div>
          )}
          <div className={`status-panel tone-${STATUS[a.status].tone}`} data-testid="text-status-explain">
            <strong>{STATUS[a.status].label}</strong>
            <p>{STATUS[a.status].client}</p>
            <div className="status-actions">
              {isDraft && own && <>
                <Link href={`/demande-credit?edit=${a.id}`} className="btn-line" data-testid="link-edit-draft"><PencilLine size={15} /> Modifier</Link>
                <Link href={`/demande-credit?edit=${a.id}&etape=envoi`} className="btn-solid" data-testid="link-submit-draft"><Send size={15} /> Vérifier et envoyer</Link>
              </>}
              {!closed && own && !isDraft && confirm !== 'cancel' && <button type="button" className="btn-line" onClick={() => setConfirm('cancel')} data-testid="button-cancel-application"><XCircle size={15} /> Annuler ma demande</button>}
              {isDraft && own && confirm !== 'delete' && <button type="button" className="link-danger" onClick={() => setConfirm('delete')} data-testid="button-delete-application"><Trash2 size={14} /> Supprimer le brouillon</button>}
            </div>
            {confirm === 'cancel' && (
              <div className="confirm-box" role="alertdialog" aria-label="Confirmer l’annulation">
                <p>Annuler cette demande ? L’équipe arrêtera son étude. Cette action est définitive ; vous pourrez déposer une nouvelle demande.</p>
                <button type="button" className="btn-danger" disabled={setStatus.isPending} data-testid="button-confirm-cancel"
                  onClick={() => setStatus.mutate({ id: a.id, data: { status: 'cancelled', reason: 'Annulée par le client' } }, { onSuccess: () => { setConfirm(null); refresh(); } })}>
                  {setStatus.isPending ? 'Annulation…' : 'Oui, annuler'}</button>
                <button type="button" className="btn-line" onClick={() => setConfirm(null)}>Garder ma demande</button>
                {setStatus.isError && <p className="form-error">{errMsg(setStatus.error)}</p>}
              </div>
            )}
            {confirm === 'delete' && (
              <div className="confirm-box" role="alertdialog" aria-label="Confirmer la suppression">
                <p>Supprimer définitivement ce brouillon et ses pièces ?</p>
                <button type="button" className="btn-danger" disabled={del.isPending} data-testid="button-confirm-delete"
                  onClick={() => del.mutate({ id: a.id }, { onSuccess: () => { qc.invalidateQueries({ queryKey: getListApplicationsQueryKey() }); nav('/espace-client'); } })}>
                  {del.isPending ? 'Suppression…' : 'Supprimer'}</button>
                <button type="button" className="btn-line" onClick={() => setConfirm(null)}>Annuler</button>
                {del.isError && <p className="form-error">{errMsg(del.error)}</p>}
              </div>
            )}
          </div>

          <div className="case-grid">
            <div className="case-col">
              <article className="panel">
                <h2>Messages</h2>
                <Messages appId={a.id} messages={d.messages} staff={false} canWrite={a.status !== 'cancelled'} />
              </article>
              <article className="panel">
                <h2>Pièces justificatives</h2>
                <Documents appId={a.id} documents={d.documents} canUpload={own && !closed} canDelete={own && !closed} />
              </article>
            </div>
            <div className="case-col">
              <article className="panel">
                <h2>Ma demande</h2>
                <dl className="kv" data-testid="list-application-details">
                  <div><dt>Projet</dt><dd>{a.product}</dd></div>
                  <div><dt>Montant</dt><dd>{eur.format(a.amount)}</dd></div>
                  <div><dt>Durée</dt><dd>{a.months} mois</dd></div>
                  <div><dt>Nom</dt><dd>{a.firstName} {a.lastName}</dd></div>
                  <div><dt>Téléphone</dt><dd>{a.phone}</dd></div>
                  <div><dt>E-mail</dt><dd>{a.email}</dd></div>
                  <div><dt>Revenus mensuels</dt><dd>{eur.format(a.income)}</dd></div>
                  <div><dt>Charges mensuelles</dt><dd>{eur.format(a.charges)}</dd></div>
                  <div><dt>Situation</dt><dd>{a.employment}</dd></div>
                  <div><dt>Logement</dt><dd>{a.housing}</dd></div>
                  <div><dt>Créée le</dt><dd>{fmtDate(a.createdAt)}</dd></div>
                </dl>
              </article>
              <article className="panel">
                <h2>Historique</h2>
                <Timeline events={d.events} />
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
