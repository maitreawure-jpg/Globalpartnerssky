import { useMemo } from 'react';
import { Link } from 'wouter';
import { Map as MapIcon } from 'lucide-react';
import { useListContent, getListContentQueryKey, type ContentSummary } from '@workspace/api-client-react';
import { credits, creditHref } from '@/data';
import { Skel, ErrorState } from '@/components/States';
import { useMeta } from '@/lib/meta';

const params = { limit: 500 };

export default function Sitemap() {
  useMeta("Sivustokartta — Globalpartnersky");
  const list = useListContent(params, { query: { queryKey: getListContentQueryKey(params) } });
  const groups = useMemo(() => {
    const m = new Map<string, ContentSummary[]>();
    (list.data?.items ?? []).forEach((i) => {
      const seg = i.path.split('/').filter(Boolean)[0] ?? 'Etusivu';
      m.set(seg, [...(m.get(seg) ?? []), i]);
    });
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [list.data]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><MapIcon size={15} aria-hidden="true" /> Sivustokartta</span>
          <h1>Kaikki sivut yhdellä silmäyksellä.</h1>
          {list.data && <p data-testid="text-sitemap-total">{list.data.total} julkaistut sisällöt sekä palvelut ja suojatut tilat.</p>}
        </div>
      </section>
      <section className="section">
        <div className="container map-grid">
          <div className="map-col">
            <h2>Palvelut</h2>
            <ul>
              <li><Link href="/">Etusivu</Link></li>
              <li><Link href="/simulation">Kuukausierälaskuri</Link></li>
              <li><Link href="/demande-credit">Valmistele hakemus</Link></li>
              <li><Link href="/espace-client">Asiakaspalvelu</Link></li>
              <li><Link href="/contactez-nous/">Yhteystiedot</Link></li>
              <li><Link href="/etre-rappele-conseiller-franfinance/">Pyydä takaisinsoittoa</Link></li>
              <li><Link href="/reclamations/">Reklamaatiot</Link></li>
              <li><Link href="/desinscription/">Peruuta tilaus</Link></li>
              <li><Link href="/gestion-des-cookies/">Evästeiden hallinta</Link></li>
              <li><Link href="/recherche">Haku</Link></li>
            </ul>
            <h2>Luottoratkaisut</h2>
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
