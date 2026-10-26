import { useMemo } from 'react';
import { Link } from 'wouter';
import { Map as MapIcon } from 'lucide-react';
import { useListContent, getListContentQueryKey, type ContentSummary } from '@workspace/api-client-react';
import { credits, creditHref } from '@/data';
import { Skel, ErrorState } from '@/components/States';
import { useMeta } from '@/lib/meta';

const params = { limit: 500 };

export default function Sitemap() {
  useMeta('Plan du site — Globalpartnersky');
  const list = useListContent(params, { query: { queryKey: getListContentQueryKey(params) } });
  const groups = useMemo(() => {
    const m = new Map<string, ContentSummary[]>();
    (list.data?.items ?? []).forEach((i) => {
      const seg = i.path.split('/').filter(Boolean)[0] ?? 'accueil';
      m.set(seg, [...(m.get(seg) ?? []), i]);
    });
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [list.data]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><MapIcon size={15} aria-hidden="true" /> Plan du site</span>
          <h1>Toutes les pages, en un coup d’œil.</h1>
          {list.data && <p data-testid="text-sitemap-total">{list.data.total} contenus publiés, plus les services et espaces sécurisés.</p>}
        </div>
      </section>
      <section className="section">
        <div className="container map-grid">
          <div className="map-col">
            <h2>Services</h2>
            <ul>
              <li><Link href="/">Accueil</Link></li>
              <li><Link href="/simulation">Calculateur de mensualité</Link></li>
              <li><Link href="/demande-credit">Préparer une demande</Link></li>
              <li><Link href="/espace-client">Espace client</Link></li>
              <li><Link href="/contactez-nous/">Contact</Link></li>
              <li><Link href="/etre-rappele-conseiller-franfinance/">Être rappelé</Link></li>
              <li><Link href="/reclamations/">Réclamations</Link></li>
              <li><Link href="/desinscription/">Désinscription</Link></li>
              <li><Link href="/gestion-des-cookies/">Gestion des cookies</Link></li>
              <li><Link href="/recherche">Recherche</Link></li>
            </ul>
            <h2>Solutions de crédit</h2>
            <ul>{credits.map((c) => <li key={c.slug}><Link href={creditHref(c.slug)}>{c.label}</Link></li>)}</ul>
          </div>
          {list.isLoading ? <Skel lines={10} /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} /> : groups.map(([seg, items]) => (
            <div className="map-col" key={seg}>
              <h2>{seg.replace(/-/g, ' ')} <small>{items.length}</small></h2>
              <ul>{items.slice().sort((a, b) => a.path.localeCompare(b.path)).map((i) => <li key={i.path}><Link href={i.path}>{i.title}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
