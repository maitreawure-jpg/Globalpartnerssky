import { Link } from 'wouter';
import { ArrowRight, FilePlus2, FolderOpen, Briefcase, PencilLine } from 'lucide-react';
import { useListApplications, getListApplicationsQueryKey, type Profile } from '@workspace/api-client-react';
import { Protected, isStaff } from '@/components/Guards';
import { Skel, ErrorState, Empty } from '@/components/States';
import { StatusBadge } from '@/components/CaseParts';
import { CLOSED, eur, fmtDate, STATUS } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function ClientSpace() {
  useMeta('Mon espace client — Globalpartnersky');
  return <Protected gateTitle="Votre espace client" gateText="Connectez-vous pour retrouver vos demandes, vos pièces et vos échanges avec l’équipe.">{(me) => <Space me={me} />}</Protected>;
}

function Space({ me }: { me: Profile }) {
  const list = useListApplications(undefined, { query: { queryKey: getListApplicationsQueryKey(), refetchInterval: 30_000 } });
  const staff = isStaff(me);
  const mine = (list.data ?? []).filter((a) => a.ownerId === me.id);
  const active = mine.filter((a) => !CLOSED.includes(a.status));
  const first = me.name?.split(' ')[0] || '';
  return (
    <>
      <section className="space-hero">
        <div className="container space-hero-in">
          <div>
            <span className="eyebrow">Espace client</span>
            <h1 data-testid="text-welcome">Bonjour{first ? ` ${first}` : ''}.</h1>
            <p>{active.length ? `${active.length} demande${active.length > 1 ? 's' : ''} en cours.` : 'Aucune demande en cours.'} Vos informations ne sont visibles que par vous et l’équipe autorisée.</p>
          </div>
          <div className="space-actions">
            <Link href="/demande-credit" className="button button-red" data-testid="link-new-application"><FilePlus2 size={17} /> Nouvelle demande</Link>
            {staff && <Link href="/equipe" className="button button-ghost" data-testid="link-team-space"><Briefcase size={17} /> Espace équipe</Link>}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="list-head"><h2 className="group-title">Mes demandes</h2>{list.data && <span className="count">{mine.length} au total</span>}</div>
          {list.isLoading ? <Skel lines={4} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
            : mine.length === 0 ? (
              <Empty icon={<FolderOpen size={24} />} title="Vous n’avez pas encore de demande" action={<Link href="/demande-credit" className="button button-red">Préparer ma première demande <ArrowRight size={16} /></Link>}>
                Quatre étapes, environ cinq minutes. Votre brouillon est enregistré et vous pouvez le reprendre à tout moment avant de l’envoyer.
              </Empty>
            ) : (
              <ul className="case-cards">
                {mine.map((a) => (
                  <li key={a.id} className={`case-card tone-${STATUS[a.status].tone}`} data-testid={`card-application-${a.id}`}>
                    <div className="case-top"><span className="ref">{a.reference}</span><StatusBadge status={a.status} /></div>
                    <h3>{a.product}</h3>
                    <p className="case-amt">{eur.format(a.amount)} <span>sur {a.months} mois</span></p>
                    <p className="case-hint">{STATUS[a.status].client}</p>
                    <div className="case-foot">
                      <span>Mis à jour le {fmtDate(a.updatedAt)}</span>
                      {a.status === 'draft' && <Link href={`/demande-credit?edit=${a.id}`} className="mini-link" data-testid={`link-edit-${a.id}`}><PencilLine size={14} /> Reprendre</Link>}
                      <Link href={`/espace-client/dossiers/${a.id}`} className="mini-link strong" data-testid={`link-open-${a.id}`}>Ouvrir <ArrowRight size={14} /></Link>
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
