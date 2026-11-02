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
  useMeta("Tiimi · Hakemus — Globalpartnersky");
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

  if (q.isLoading) return <TeamShell me={me} title="Hakemus"><Skel lines={8} tall /></TeamShell>;
  if (q.isError) {
    if (errStatus(q.error) === 404) return <NotFound />;
    return <TeamShell me={me} title="Hakemus"><ErrorState error={q.error} onRetry={() => q.refetch()} /></TeamShell>;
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
    <TeamShell me={me} title={a.applicantName || `${a.firstName} ${a.lastName ?? ''}`.trim()} sub={`${a.reference} · ${a.product} · ${eur.format(a.amount)}${a.months ? ` / ${a.months} kuukautta` : ''}`}
      actions={<Link href="/equipe" className="btn-line"><ArrowLeft size={15} /> Kaikki hakemukset</Link>}>
      <div className="case-grid team-case">
        <div className="case-col">
          <article className="panel decision">
            <div className="panel-head"><h2>Päätös ja tila</h2><StatusBadge status={a.status} /></div>
            {a.status === 'draft' ? (
              <p className="fine">Asiakkaan luonnos, jota ei ole lähetetty: ei vielä tarkasteltavana.</p>
            ) : (
              <>
                <div className="form-row">
                  <label className="f"><span>Uusi tila</span>
                    <select value={next} onChange={(e) => setNext(e.target.value as ApplicationStatus)} data-testid="select-new-status">
                      {statusOptions.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
                    </select>
                  </label>
                  <label className="f"><span>Syy (näkyy historiassa)</span>
                    <input value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} placeholder="Esim. puuttuvat palkkakuitit" data-testid="input-status-reason" />
                  </label>
                </div>
                {next === 'approved' && (
                  <div className="notice warn"><AlertTriangle size={18} /><p><b>« Myönteinen lausunto »</b> tarkoittaa, että tiimi on katsonut hakemuksen hyväksyttäväksi. Se ei ole luottosopimus tai sitoumus rahoituksesta; varoja ei makseta.</p></div>
                )}
                <div className="row-actions">
                  <button type="button" className="button button-red sm" onClick={apply} disabled={upd.isPending || !next || next === a.status} data-testid="button-apply-status">
                    {upd.isPending ? "Päivitetään…" : "Päivitä tila"}
                  </button>
                  {done && <span className="saved" role="status"><Check size={16} /> Tila päivitetty</span>}
                </div>
                {upd.isError && <p className="form-error" role="alert">{errMsg(upd.error)}</p>}
              </>
            )}
          </article>
          <article className="panel">
            <h2>Viestintä ja sisäiset muistiinpanot</h2>
            <Messages appId={a.id} messages={d.messages} staff canWrite />
          </article>
        </div>
        <div className="case-col">
          <article className="panel">
            <h2>Ilmoitettu profiili</h2>
            <dl className="kv">
              <div><dt>Sähköposti</dt><dd>{a.email}</dd></div>
              <div><dt>Puhelin</dt><dd>{a.phone}</dd></div>
              <div><dt>Kuukausitulot</dt><dd>{eur.format(a.income)}</dd></div>
              <div><dt>Kuukausikulut</dt><dd>{a.charges == null ? 'Ei ilmoitettu tässä lomakkeessa' : eur.format(a.charges)}</dd></div>
              <div><dt>Kulut / tulot</dt><dd>{ratio === null ? '—' : `${ratio.toFixed(1).replace('.', ',')} %`}</dd></div>
              <div><dt>Tilanne</dt><dd>{a.employment}</dd></div>
              <div><dt>Asuminen</dt><dd>{a.housing || 'Ei ilmoitettu tässä lomakkeessa'}</dd></div>
              {a.months != null && <div><dt>Kesto</dt><dd>{a.months} kuukautta</dd></div>}
              {a.loanType && <div><dt>Lainatyyppi</dt><dd>{a.loanType === 'personal' ? 'Henkilökohtainen laina' : 'Yrityslaina'}</dd></div>}
              {a.jobTitle && <div><dt>Ammatti</dt><dd>{a.jobTitle}</dd></div>}
              {a.location && <div><dt>Paikkakunta</dt><dd>{a.location}</dd></div>}
              {a.salaryMethod && <div><dt>Palkanmaksutapa</dt><dd>{a.salaryMethod === 'bank_transfer' ? 'Pankkisiirto' : 'Muu maksutapa'}</dd></div>}
              <div><dt>Luotu</dt><dd>{fmtDateTime(a.createdAt)}</dd></div>
              <div><dt>Päivitetty</dt><dd>{fmtDateTime(a.updatedAt)}</dd></div>
            </dl>
          </article>
          <article className="panel">
            <h2>Liitteet</h2>
            <Documents appId={a.id} documents={d.documents} canUpload={false} canDelete />
          </article>
          <article className="panel">
            <h2>Historia</h2>
            <Timeline events={d.events} />
          </article>
        </div>
      </div>
    </TeamShell>
  );
}
