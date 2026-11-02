import { Link } from 'wouter';
import { ArrowRight, FilePlus2, FolderOpen, Briefcase, PencilLine, MessageSquareText } from 'lucide-react';
import { useListApplications, getListApplicationsQueryKey, useListMyInquiries, getListMyInquiriesQueryKey, type Profile } from '@workspace/api-client-react';
import { Protected, isStaff } from '@/components/Guards';
import { Skel, ErrorState, Empty } from '@/components/States';
import { StatusBadge } from '@/components/CaseParts';
import { CLOSED, eur, fmtDate, STATUS } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function ClientSpace() {
  useMeta("Asiakassivuni — Globalpartnersky");
  return <Protected gateTitle="Asiakassivusi" gateText="Kirjaudu sisään löytääksesi hakemuksesi, liitteesi ja viestinvaihdon tiimin kanssa.">{(me) => <Space me={me} />}</Protected>;
}

function Space({ me }: { me: Profile }) {
  const list = useListApplications(undefined, { query: { queryKey: getListApplicationsQueryKey(), refetchInterval: 30_000 } });
  const inbox = useListMyInquiries({ query: { queryKey: getListMyInquiriesQueryKey(), refetchInterval: 30_000 } });
  const staff = isStaff(me);
  const mine = (list.data ?? []).filter((a) => a.ownerId === me.id);
  const active = mine.filter((a) => !CLOSED.includes(a.status));
  const first = me.name?.split(' ')[0] || '';
  return (
    <>
      <section className="space-hero">
        <div className="container space-hero-in">
          <div>
            <span className="eyebrow">Asiakassivut</span>
            <h1 data-testid="text-welcome">Hei{first ? ` ${first}` : ''}.</h1>
            <p>{active.length ? `${active.length} aktiivista hakemusta.` : "Ei vireillä olevia hakemuksia."} Tietosi ovat vain sinun ja valtuutetun tiimin nähtävissä.</p>
          </div>
          <div className="space-actions">
            <Link href="/demande-credit" className="button button-red" data-testid="link-new-application"><FilePlus2 size={17} /> Uusi hakemus</Link>
            {staff && <Link href="/equipe" className="button button-ghost" data-testid="link-team-space"><Briefcase size={17} /> Tiimin tila</Link>}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="list-head"><h2 className="group-title">Hakemukseni</h2>{list.data && <span className="count">{mine.length} yhteensä</span>}</div>
          {list.isLoading ? <Skel lines={4} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
            : mine.length === 0 ? (
              <Empty icon={<FolderOpen size={24} />} title="Sinulla ei ole vielä hakemuksia" action={<Link href="/demande-credit" className="button button-red">Valmistele ensimmäinen hakemuksesi<ArrowRight size={16} /></Link>}>
                Neljä vaihetta, noin viisi minuuttia. Luonnoksesi tallennetaan, ja voit jatkaa sitä milloin tahansa ennen lähettämistä.</Empty>
            ) : (
              <ul className="case-cards">
                {mine.map((a) => (
                  <li key={a.id} className={`case-card tone-${STATUS[a.status].tone}`} data-testid={`card-application-${a.id}`}>
                    <div className="case-top"><span className="ref">{a.reference}</span><StatusBadge status={a.status} /></div>
                    <h3>{a.product}</h3>
                    <p className="case-amt">{eur.format(a.amount)} <span>{a.months ? `ajalle ${a.months} kuukautta` : 'lainahakemus'}</span></p>
                    <p className="case-hint">{STATUS[a.status].client}</p>
                    <div className="case-foot">
                      <span>Päivitetty{fmtDate(a.updatedAt)}</span>
                      {a.status === 'draft' && <Link href={`/demande-credit?edit=${a.id}`} className="mini-link" data-testid={`link-edit-${a.id}`}><PencilLine size={14} /> Jatka</Link>}
                      <Link href={`/espace-client/dossiers/${a.id}`} className="mini-link strong" data-testid={`link-open-${a.id}`}>Avaa<ArrowRight size={14} /></Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="list-head gp-inbox-head">
              <h2 className="group-title">Viestini</h2>
              {inbox.data && <span className="count">{inbox.data.length} keskustelua</span>}
            </div>
            {inbox.isLoading ? <Skel lines={2} /> : inbox.isError ? <ErrorState error={inbox.error} onRetry={() => inbox.refetch()} />
              : !inbox.data?.length ? (
                <Empty icon={<MessageSquareText size={22} />} title="Ei viestejä">
                  Yhteydenotot ja tiimin vastaukset näkyvät tässä.
                </Empty>
              ) : (
                <ul className="case-cards gp-inbox-cards">
                  {[...inbox.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((item) => (
                    <li key={item.id} className="case-card" data-testid={`card-inquiry-${item.id}`}>
                      <div className="case-top"><span className="ref">{item.reference}</span><span className="badge">{item.status === 'done' ? 'Käsitelty' : item.status === 'processing' ? 'Käsittelyssä' : 'Uusi'}</span></div>
                      <h3>{item.kind === 'contact' ? 'Yhteydenotto' : item.kind === 'callback' ? 'Takaisinsoittopyyntö' : 'Asiakaspalveluviesti'}</h3>
                      <p className="case-hint">{item.message}</p>
                      <div className="case-foot">
                        <span>{fmtDate(item.createdAt)}</span>
                        <Link href={`/espace-client/messages/${item.id}`} className="mini-link strong">Avaa keskustelu<ArrowRight size={14} /></Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
        </div>
      </section>
    </>
  );
}
