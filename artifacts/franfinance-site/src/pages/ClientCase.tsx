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
  useMeta('Hakemukseni — Globalpartnersky');
  return <Protected gateTitle="Kirjaudu sisään nähdäksesi tämän hakemuksen">{(me) => <CaseView me={me} />}</Protected>;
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
    return <section className="section"><div className="container narrow"><ErrorState error={q.error} onRetry={() => q.refetch()} title="Hakemukseen ei pääse" /></div></section>;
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
          <Link href="/espace-client" className="back-link light"><ArrowLeft size={15} /> Hakemukseni</Link>
          <div className="case-hero-row">
            <div>
              <span className="ref light" data-testid="text-reference">{a.reference}</span>
              <h1>{a.product}</h1>
              <p className="case-amt light">{eur.format(a.amount)} <span>{a.months ? `/ ${a.months} kuukautta` : 'hakemus'}</span></p>
            </div>
            <StatusBadge status={a.status} />
          </div>
          {!own && isStaff(me) && <p className="notice soft dark"><Info size={16} /> Tarkastelet tätä hakemusta tiimin jäsenenä. <Link href={`/equipe/dossiers/${a.id}`}>Avaa tiiminäkymä</Link></p>}
        </div>
      </section>

      <section className="section slim-top">
        <div className="container">
          {justSent && a.status === 'submitted' && (
            <div className="notice ok" role="status" data-testid="notice-sent"><CheckCircle2 size={22} /><div><strong>Hakemus lähetetty tiimille.</strong><p>Se käsitellään pian. Saat tiedon täällä, viestiketjussa ja historiassa. Tämä lähetys ei ole luottotarjous.</p></div></div>
          )}
          <div className={`status-panel tone-${STATUS[a.status].tone}`} data-testid="text-status-explain">
            <strong>{STATUS[a.status].label}</strong>
            <p>{STATUS[a.status].client}</p>
            <div className="status-actions">
              {isDraft && own && <>
                <Link href={`/demande-credit?edit=${a.id}`} className="btn-line" data-testid="link-edit-draft"><PencilLine size={15} /> Muokkaa</Link>
                <Link href={`/demande-credit?edit=${a.id}&etape=envoi`} className="btn-solid" data-testid="link-submit-draft"><Send size={15} /> Tarkista ja lähetä</Link>
              </>}
              {!closed && own && !isDraft && confirm !== 'cancel' && <button type="button" className="btn-line" onClick={() => setConfirm('cancel')} data-testid="button-cancel-application"><XCircle size={15} /> Peruuta hakemukseni</button>}
              {isDraft && own && confirm !== 'delete' && <button type="button" className="link-danger" onClick={() => setConfirm('delete')} data-testid="button-delete-application"><Trash2 size={14} /> Poista luonnos</button>}
            </div>
            {confirm === 'cancel' && (
              <div className="confirm-box" role="alertdialog" aria-label="Vahvista peruutus">
                <p>Peruuta tämä hakemus? Tiimi lopettaa sen käsittelyn. Tämä toiminto on lopullinen; voit jättää uuden hakemuksen.</p>
                <button type="button" className="btn-danger" disabled={setStatus.isPending} data-testid="button-confirm-cancel"
                  onClick={() => setStatus.mutate({ id: a.id, data: { status: 'cancelled', reason: "Asiakkaan peruuttama" } }, { onSuccess: () => { setConfirm(null); refresh(); } })}>
                  {setStatus.isPending ? 'Peruutetaan…' : "Kyllä, peruuta"}</button>
                <button type="button" className="btn-line" onClick={() => setConfirm(null)}>Pidä hakemukseni</button>
                {setStatus.isError && <p className="form-error">{errMsg(setStatus.error)}</p>}
              </div>
            )}
            {confirm === 'delete' && (
              <div className="confirm-box" role="alertdialog" aria-label="Vahvista poisto">
                <p>Poista tämä luonnos ja sen liitteet pysyvästi?</p>
                <button type="button" className="btn-danger" disabled={del.isPending} data-testid="button-confirm-delete"
                  onClick={() => del.mutate({ id: a.id }, { onSuccess: () => { qc.invalidateQueries({ queryKey: getListApplicationsQueryKey() }); nav('/espace-client'); } })}>
                  {del.isPending ? 'Poistetaan…' : 'Poista'}</button>
                <button type="button" className="btn-line" onClick={() => setConfirm(null)}>Peruuta</button>
                {del.isError && <p className="form-error">{errMsg(del.error)}</p>}
              </div>
            )}
          </div>

          <div className="case-grid">
            <div className="case-col">
              <article className="panel">
                <h2>Viestit</h2>
                <Messages appId={a.id} messages={d.messages} staff={false} canWrite={a.status !== 'cancelled'} />
              </article>
              <article className="panel">
                <h2>Liitteet</h2>
                <Documents appId={a.id} documents={d.documents} canUpload={own && !closed} canDelete={own && !closed} />
              </article>
            </div>
            <div className="case-col">
              <article className="panel">
                <h2>Hakemukseni</h2>
                <dl className="kv" data-testid="list-application-details">
                  <div><dt>Projekti</dt><dd>{a.product}</dd></div>
                  <div><dt>Summa</dt><dd>{eur.format(a.amount)}</dd></div>
                  <div><dt>Kesto</dt><dd>{a.months ? `${a.months} kuukautta` : 'Ei ilmoitettu tässä lomakkeessa'}</dd></div>
                  <div><dt>Nimi</dt><dd>{a.applicantName || `${a.firstName} ${a.lastName ?? ''}`.trim()}</dd></div>
                  <div><dt>Puhelinnumero</dt><dd>{a.phone}</dd></div>
                  <div><dt>Sähköposti</dt><dd>{a.email}</dd></div>
                  <div><dt>Kuukausitulot</dt><dd>{eur.format(a.income)}</dd></div>
                  <div><dt>Kuukausimenot</dt><dd>{a.charges == null ? 'Ei ilmoitettu tässä lomakkeessa' : eur.format(a.charges)}</dd></div>
                  <div><dt>Tilanne</dt><dd>{a.employment}</dd></div>
                  <div><dt>Asuminen</dt><dd>{a.housing || 'Ei ilmoitettu tässä lomakkeessa'}</dd></div>
                  {a.loanType && <div><dt>Lainatyyppi</dt><dd>{a.loanType === 'personal' ? 'Henkilökohtainen laina' : 'Yrityslaina'}</dd></div>}
                  {a.jobTitle && <div><dt>Ammatti</dt><dd>{a.jobTitle}</dd></div>}
                  {a.location && <div><dt>Paikkakunta</dt><dd>{a.location}</dd></div>}
                  {a.salaryMethod && <div><dt>Palkanmaksutapa</dt><dd>{a.salaryMethod === 'bank_transfer' ? 'Pankkisiirto' : 'Muu maksutapa'}</dd></div>}
                  <div><dt>Luotu</dt><dd>{fmtDate(a.createdAt)}</dd></div>
                </dl>
              </article>
              <article className="panel">
                <h2>Historia</h2>
                <Timeline events={d.events} />
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
