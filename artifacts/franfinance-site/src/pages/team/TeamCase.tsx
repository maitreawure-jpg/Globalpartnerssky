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
  useMeta('Équipe · Dossier — Globalpartnersky');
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

  if (q.isLoading) return <TeamShell me={me} title="Dossier"><Skel lines={8} tall /></TeamShell>;
  if (q.isError) {
    if (errStatus(q.error) === 404) return <NotFound />;
    return <TeamShell me={me} title="Dossier"><ErrorState error={q.error} onRetry={() => q.refetch()} /></TeamShell>;
  }
  const d = q.data!;
  const a = d.application;
  const ratio = a.income > 0 ? (a.charges / a.income) * 100 : null;
  const statusOptions = STATUS_ORDER.filter((s) => s !== 'draft' || a.status === 'draft');

  const apply = () => {
    if (!next || next === a.status) return;
    upd.mutate({ id: a.id, data: { status: next, ...(reason.trim() ? { reason: reason.trim() } : {}) } }, {
      onSuccess: () => { setReason(''); setDone(true); refresh(); qc.invalidateQueries({ queryKey: getGetTeamSummaryQueryKey() }); window.setTimeout(() => setDone(false), 2500); },
    });
  };

  return (
    <TeamShell me={me} title={`${a.firstName} ${a.lastName}`} sub={`${a.reference} · ${a.product} · ${eur.format(a.amount)} sur ${a.months} mois`}
      actions={<Link href="/equipe" className="btn-line"><ArrowLeft size={15} /> Tous les dossiers</Link>}>
      <div className="case-grid team-case">
        <div className="case-col">
          <article className="panel decision">
            <div className="panel-head"><h2>Décision et statut</h2><StatusBadge status={a.status} /></div>
            {a.status === 'draft' ? (
              <p className="fine">Brouillon non envoyé par le client : il n’est pas encore à étudier.</p>
            ) : (
              <>
                <div className="form-row">
                  <label className="f"><span>Nouveau statut</span>
                    <select value={next} onChange={(e) => setNext(e.target.value as ApplicationStatus)} data-testid="select-new-status">
                      {statusOptions.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
                    </select>
                  </label>
                  <label className="f"><span>Motif (visible dans l’historique)</span>
                    <input value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} placeholder="Ex. : bulletins de salaire manquants" data-testid="input-status-reason" />
                  </label>
                </div>
                {next === 'approved' && (
                  <div className="notice warn"><AlertTriangle size={18} /><p><b>« Avis favorable »</b> signifie que le dossier est jugé recevable par l’équipe. Ce n’est pas un contrat de crédit ni un engagement de financement ; aucune somme n’est versée.</p></div>
                )}
                <div className="row-actions">
                  <button type="button" className="button button-red sm" onClick={apply} disabled={upd.isPending || !next || next === a.status} data-testid="button-apply-status">
                    {upd.isPending ? 'Mise à jour…' : 'Appliquer le statut'}
                  </button>
                  {done && <span className="saved" role="status"><Check size={16} /> Statut mis à jour</span>}
                </div>
                {upd.isError && <p className="form-error" role="alert">{errMsg(upd.error)}</p>}
              </>
            )}
          </article>
          <article className="panel">
            <h2>Échanges et notes internes</h2>
            <Messages appId={a.id} messages={d.messages} staff canWrite />
          </article>
        </div>
        <div className="case-col">
          <article className="panel">
            <h2>Profil déclaré</h2>
            <dl className="kv">
              <div><dt>E-mail</dt><dd>{a.email}</dd></div>
              <div><dt>Téléphone</dt><dd>{a.phone}</dd></div>
              <div><dt>Revenus mensuels</dt><dd>{eur.format(a.income)}</dd></div>
              <div><dt>Charges mensuelles</dt><dd>{eur.format(a.charges)}</dd></div>
              <div><dt>Charges / revenus</dt><dd>{ratio === null ? '—' : `${ratio.toFixed(1).replace('.', ',')} %`}</dd></div>
              <div><dt>Situation</dt><dd>{a.employment}</dd></div>
              <div><dt>Logement</dt><dd>{a.housing}</dd></div>
              <div><dt>Créé</dt><dd>{fmtDateTime(a.createdAt)}</dd></div>
              <div><dt>Mis à jour</dt><dd>{fmtDateTime(a.updatedAt)}</dd></div>
            </dl>
          </article>
          <article className="panel">
            <h2>Pièces</h2>
            <Documents appId={a.id} documents={d.documents} canUpload={false} canDelete />
          </article>
          <article className="panel">
            <h2>Historique</h2>
            <Timeline events={d.events} />
          </article>
        </div>
      </div>
    </TeamShell>
  );
}
