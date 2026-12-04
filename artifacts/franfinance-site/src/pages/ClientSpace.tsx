import { Link } from 'wouter';
import { ArrowRight, FilePlus2, FolderOpen, Briefcase, PencilLine, MessageSquareText } from 'lucide-react';
import { useListApplications, getListApplicationsQueryKey, useListMyInquiries, getListMyInquiriesQueryKey, type Profile } from '@workspace/api-client-react';
import { Protected, isStaff } from '@/components/Guards';
import { Skel, ErrorState, Empty } from '@/components/States';
import { StatusBadge } from '@/components/CaseParts';
import { CLOSED, eur, fmtDate, STATUS } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function ClientSpace() {
  useMeta("Area clienti — Globalpartnersky");
  return <Protected gateTitle="Area clienti" gateText="Accedi per consultare le tue richieste, gli allegati e le conversazioni con il team.">{(me) => <Space me={me} />}</Protected>;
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
            <span className="eyebrow">Area clienti</span>
            <h1 data-testid="text-welcome">Ciao{first ? ` ${first}` : ''}.</h1>
            <p>{active.length ? `${active.length} richieste attive.` : "Non hai richieste in corso."} I tuoi dati sono visibili solo a te e al team autorizzato.</p>
          </div>
          <div className="space-actions">
            <Link href="/demande-credit" className="button button-red" data-testid="link-new-application"><FilePlus2 size={17} /> Nuova richiesta</Link>
            {staff && <Link href="/equipe" className="button button-ghost" data-testid="link-team-space"><Briefcase size={17} /> Area team</Link>}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="list-head"><h2 className="group-title">Le mie richieste</h2>{list.data && <span className="count">{mine.length} in totale</span>}</div>
          {list.isLoading ? <Skel lines={4} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
            : mine.length === 0 ? (
              <Empty icon={<FolderOpen size={24} />} title="Non hai ancora richieste" action={<Link href="/demande-credit" className="button button-red">Prepara la tua prima richiesta<ArrowRight size={16} /></Link>}>
                Quattro passaggi, circa cinque minuti. La bozza viene salvata e puoi riprenderla in qualsiasi momento prima dell'invio.</Empty>
            ) : (
              <ul className="case-cards">
                {mine.map((a) => (
                  <li key={a.id} className={`case-card tone-${STATUS[a.status].tone}`} data-testid={`card-application-${a.id}`}>
                    <div className="case-top"><span className="ref">{a.reference}</span><StatusBadge status={a.status} /></div>
                    <h3>{a.product}</h3>
                    <p className="case-amt">{eur.format(a.amount)} <span>{a.months ? `per ${a.months} mesi` : 'richiesta di prestito'}</span></p>
                    <p className="case-hint">{STATUS[a.status].client}</p>
                    <div className="case-foot">
                      <span>Aggiornata il {fmtDate(a.updatedAt)}</span>
                      {a.status === 'draft' && <Link href={`/demande-credit?edit=${a.id}`} className="mini-link" data-testid={`link-edit-${a.id}`}><PencilLine size={14} /> Continua</Link>}
                      <Link href={`/espace-client/dossiers/${a.id}`} className="mini-link strong" data-testid={`link-open-${a.id}`}>Apri<ArrowRight size={14} /></Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="list-head gp-inbox-head">
              <h2 className="group-title">I miei messaggi</h2>
              {inbox.data && <span className="count">{inbox.data.length} conversazioni</span>}
            </div>
            {inbox.isLoading ? <Skel lines={2} /> : inbox.isError ? <ErrorState error={inbox.error} onRetry={() => inbox.refetch()} />
              : !inbox.data?.length ? (
                <Empty icon={<MessageSquareText size={22} />} title="Nessun messaggio">
                  Qui vedrai i tuoi messaggi e le risposte del team.
                </Empty>
              ) : (
                <ul className="case-cards gp-inbox-cards">
                  {[...inbox.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((item) => (
                    <li key={item.id} className="case-card" data-testid={`card-inquiry-${item.id}`}>
                      <div className="case-top"><span className="ref">{item.reference}</span><span className="badge">{item.status === 'done' ? 'Completata' : item.status === 'processing' ? 'In corso' : 'Nuova'}</span></div>
                      <h3>{item.kind === 'contact' ? 'Messaggio' : item.kind === 'callback' ? 'Richiesta di richiamata' : 'Messaggio all’assistenza clienti'}</h3>
                      <p className="case-hint">{item.message}</p>
                      <div className="case-foot">
                        <span>{fmtDate(item.createdAt)}</span>
                        <Link href={`/espace-client/messages/${item.id}`} className="mini-link strong">Apri la conversazione<ArrowRight size={14} /></Link>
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
