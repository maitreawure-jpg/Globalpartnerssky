import { useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Clock3, FileText, Info, Search, ShieldAlert, ListTree, HelpCircle } from 'lucide-react';
import { useGetContentPage, useListContent, getGetContentPageQueryKey, getListContentQueryKey, type ContentPage, type ContentSummary, type ListContentParams } from '@workspace/api-client-react';
import NotFound from '@/pages/not-found';
import { Skel, ErrorState, Empty } from '@/components/States';
import { InquiryForm } from '@/components/InquiryForm';
import { errStatus, KIND_LABEL } from '@/lib/format';
import { useMeta } from '@/lib/meta';

const PARTNER_RX = /(parrain|cashback|partenaire|apporteur|bourbon|carte-cadeau|programme-fidelite|remboursement-offert)/i;
const UNSUB_RX = /(desinscri|desabonn|unsubscribe|opposition)/i;
const GLOSS_RX = /(lexique|glossaire)/i;

function useContentPath() {
  const [loc] = useLocation();
  return decodeURIComponent(loc || '/');
}

export default function ContentRoute() {
  const path = useContentPath();
  const alt = path.endsWith('/') ? path.replace(/\/+$/, '') || '/' : `${path}/`;
  const first = useGetContentPage({ path }, { query: { queryKey: getGetContentPageQueryKey({ path }), retry: false } });
  const firstMissing = first.isError && errStatus(first.error) === 404;
  const second = useGetContentPage({ path: alt }, { query: { queryKey: getGetContentPageQueryKey({ path: alt }), enabled: firstMissing, retry: false } });

  if (first.isLoading || (firstMissing && second.isLoading)) return <PageSkeleton />;
  const page = first.data ?? second.data;
  if (!page) {
    const err = firstMissing ? second.error : first.error;
    if (firstMissing && (!second.error || errStatus(second.error) === 404)) return <NotFound />;
    return <section className="section"><div className="container narrow"><ErrorState error={err} onRetry={() => { first.refetch(); }} /></div></section>;
  }
  return <ContentView page={page} />;
}

function PageSkeleton() {
  return (
    <>
      <section className="page-hero"><div className="container"><span className="skel dark" style={{ width: 140 }} /><span className="skel dark tall" style={{ width: '70%', marginTop: 16 }} /><span className="skel dark" style={{ width: '55%', marginTop: 12 }} /></div></section>
      <section className="section"><div className="container narrow"><Skel lines={7} /></div></section>
    </>
  );
}

function crumbsFor(path: string) {
  const segs = path.split('/').filter(Boolean);
  return segs.slice(0, -1).map((s, i) => ({ href: `/${segs.slice(0, i + 1).join('/')}/`, label: s.replace(/-/g, ' ') }));
}

function Hero({ page, icon, children }: { page: ContentPage; icon?: ReactNode; children?: ReactNode }) {
  const indexParams = { limit: 500 };
  const index = useListContent(indexParams, { query: { queryKey: getListContentQueryKey(indexParams) } });
  const knownPaths = new Set((index.data?.items ?? []).map((p) => p.path));
  const crumbs = crumbsFor(page.path).filter((c) => knownPaths.has(c.href));
  return (
    <section className="page-hero">
      <div className="container">
        <nav className="crumbs" aria-label="Fil d’Ariane">
          <Link href="/">Accueil</Link>
          {crumbs.map((c) => <span key={c.href} className="crumb"><ChevronRight size={13} aria-hidden="true" /><Link href={c.href}>{c.label}</Link></span>)}
        </nav>
        <span className="eyebrow">{icon}{KIND_LABEL[page.kind] ?? 'Information'}</span>
        <h1 data-testid="text-page-title">{page.title}</h1>
        {page.summary && <p>{page.summary}</p>}
        {children}
      </div>
    </section>
  );
}

function Paras({ text }: { text: string }) {
  return <>{text.split(/\n{2,}|\n/).filter((t) => t.trim()).map((t, i) => <p key={i}>{t}</p>)}</>;
}

function Sections({ page }: { page: ContentPage }) {
  return (
    <div className="prose">
      {page.sections.map((s, i) => (
        <section key={`${s.heading}-${i}`} id={`s-${i}`}>
          {s.heading && <h2>{s.heading}</h2>}
          <Paras text={s.text} />
        </section>
      ))}
    </div>
  );
}

function ApplyBand({ product }: { product?: string }) {
  return (
    <section className="apply-band">
      <div className="container apply-inner">
        <div>
          <h2>Un projet concret ? Préparez votre demande.</h2>
          <p>Brouillon enregistré, pièces déposées dans un espace privé, suivi écrit avec l’équipe. L’envoi d’une demande n’est pas une offre de crédit.</p>
        </div>
        <Link href={product ? `/demande-credit?produit=${encodeURIComponent(product)}` : '/demande-credit'} className="button button-red" data-testid="link-apply-band">Préparer ma demande <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

function ContentView({ page }: { page: ContentPage }) {
  useMeta(`${page.title} — Globalpartnersky`, page.summary);
  if (page.kind === 'category') return GLOSS_RX.test(page.path) ? <GlossaryIndex page={page} /> : <CategoryView page={page} />;
  if (page.kind === 'faq' || page.kind === 'questions') return <FaqView page={page} />;
  if (page.kind === 'glossary') return <GlossaryTerm page={page} />;
  if (page.kind === 'post') return <ArticleView page={page} />;
  return <PageView page={page} />;
}

function PartnerNotice() {
  return (
    <div className="notice" role="note" data-testid="notice-partner">
      <ShieldAlert size={22} aria-hidden="true" />
      <div>
        <strong>Aucun programme partenaire n’est disponible.</strong>
        <p>Cette ancienne adresse décrivait un programme de partenariat ou d’avantages. Globalpartnersky ne propose actuellement ni carte, ni remboursement, ni prime, ni versement d’aucune sorte. Les informations ci-dessous sont conservées à titre de référence uniquement.</p>
      </div>
    </div>
  );
}

function PageView({ page }: { page: ContentPage }) {
  const partner = PARTNER_RX.test(page.path);
  const unsub = UNSUB_RX.test(page.path);
  const insurance = page.path.startsWith('/assurances');
  const rachat = page.path.startsWith('/rachat-credit');
  return (
    <>
      <Hero page={page} icon={<FileText size={15} aria-hidden="true" />} />
      <section className="section">
        <div className="container article-grid">
          <div>
            {partner && <PartnerNotice />}
            <Sections page={page} />
            {unsub && (<><h2 className="block-title">Confirmer votre désinscription</h2><InquiryForm kind="unsubscribe" /></>)}
            {insurance && (<div id="question-assurance"><h2 className="block-title">Poser une question sur une assurance</h2><p className="lead">L’équipe vous répond par écrit. Aucune souscription n’est réalisée en ligne.</p><InquiryForm kind="insurance" /></div>)}
          </div>
          <Toc page={page} />
        </div>
      </section>
      <ChildList path={page.path} />
      {!partner && !unsub && <ApplyBand product={rachat ? 'Rachat de crédits' : undefined} />}
    </>
  );
}

function Toc({ page }: { page: ContentPage }) {
  const heads = page.sections.map((s, i) => ({ h: s.heading, i })).filter((s) => s.h);
  if (heads.length < 2) return <aside className="toc"><AsideHelp /></aside>;
  return (
    <aside className="toc">
      <div className="side-card">
        <h3><ListTree size={16} aria-hidden="true" /> Sommaire</h3>
        <ol>{heads.map((s) => <li key={s.i}><a href={`#s-${s.i}`} onClick={(e) => { e.preventDefault(); document.getElementById(`s-${s.i}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{s.h}</a></li>)}</ol>
      </div>
      <AsideHelp />
    </aside>
  );
}

function AsideHelp() {
  return (
    <div className="side-card navy-card">
      <h3>Besoin d’un avis sur votre situation ?</h3>
      <p>Écrivez à l’équipe ou demandez à être rappelé.</p>
      <Link href="/contactez-nous/" className="side-link">Nous contacter <ArrowRight size={14} /></Link>
      <Link href="/etre-rappele-conseiller-franfinance/" className="side-link">Être rappelé <ArrowRight size={14} /></Link>
    </div>
  );
}

function ChildList({ path }: { path: string }) {
  const params = { prefix: path, limit: 9 };
  const q = useListContent(params, { query: { queryKey: getListContentQueryKey(params), enabled: path !== '/' } });
  const items = (q.data?.items ?? []).filter((i) => i.path !== path);
  if (!items.length) return null;
  return (
    <section className="section tint">
      <div className="container">
        <h2 className="group-title">Dans cette rubrique</h2>
        <CardGrid items={items} />
        {(q.data?.total ?? 0) > 10 && <p className="more-link"><Link href={`/recherche?prefix=${encodeURIComponent(path)}`}>Voir les {q.data?.total} contenus <ArrowRight size={14} /></Link></p>}
      </div>
    </section>
  );
}

export function CardGrid({ items }: { items: ContentSummary[] }) {
  return (
    <div className="c-grid">
      {items.map((it) => (
        <Link key={it.path} href={it.path} className="c-card" data-testid={`card-content-${it.path}`}>
          <span className="c-kind">{KIND_LABEL[it.kind] ?? it.kind}</span>
          <strong>{it.title}</strong>
          {it.summary && <span className="c-sum">{it.summary}</span>}
          <span className="sol-more">Lire <ChevronRight size={15} aria-hidden="true" /></span>
        </Link>
      ))}
    </div>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className="pager" aria-label="Pagination">
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Page précédente" data-testid="button-prev-page"><ChevronLeft size={16} /></button>
      {nums.map((n, i) => (
        <span key={n} className="pager-n">
          {i > 0 && n - nums[i - 1] > 1 && <span className="pager-gap">…</span>}
          <button type="button" aria-current={n === page ? 'page' : undefined} className={n === page ? 'is-on' : ''} onClick={() => onPage(n)} data-testid={`button-page-${n}`}>{n}</button>
        </span>
      ))}
      <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Page suivante" data-testid="button-next-page"><ChevronRight size={16} /></button>
    </nav>
  );
}

function CategoryView({ page }: { page: ContentPage }) {
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [p, setP] = useState(1);
  const isGuides = page.path === '/guides/';
  const indexKind = isGuides ? 'post' : page.path === '/faq/' ? 'faq' : page.path === '/questions/' ? 'questions' : null;
  const params: ListContentParams = { ...(indexKind ? { kind: indexKind } : { prefix: page.path }), ...(term ? { q: term } : {}), page: p, limit: 12 };
  const list = useListContent(params, { query: { queryKey: getListContentQueryKey(params), placeholderData: (prev) => prev } });
  const items = (list.data?.items ?? []).filter((i) => i.path !== page.path);
  return (
    <>
      <Hero page={page} icon={<BookOpen size={15} aria-hidden="true" />}>
        <form className="hero-search" role="search" onSubmit={(e) => { e.preventDefault(); setTerm(q.trim()); setP(1); }}>
          <Search size={18} aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher dans cette rubrique" aria-label="Rechercher dans cette rubrique" data-testid="input-category-search" />
          <button type="submit" data-testid="button-category-search">Rechercher</button>
        </form>
      </Hero>
      {page.sections.length > 0 && <section className="section slim"><div className="container narrow"><Sections page={page} /></div></section>}
      <section className="section">
        <div className="container">
          <div className="list-head">
            <h2 className="group-title">{term ? `Résultats pour « ${term} »` : isGuides ? 'Tous les articles' : 'Contenus de la rubrique'}</h2>
            {list.data && <span className="count" data-testid="text-result-count">{list.data.total} contenu{list.data.total > 1 ? 's' : ''}</span>}
          </div>
          {list.isLoading ? <div className="c-grid">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="c-card"><Skel lines={3} /></div>)}</div>
            : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
            : items.length === 0 ? <Empty icon={<Search size={22} />} title="Aucun contenu trouvé" action={term ? <button type="button" className="btn-line" onClick={() => { setQ(''); setTerm(''); }}>Effacer la recherche</button> : undefined}>Essayez un autre mot-clé ou parcourez le plan du site.</Empty>
            : <CardGrid items={items} />}
          <Pager page={p} pages={list.data?.pages ?? 1} onPage={(n) => { setP(n); window.scrollTo({ top: 300, behavior: 'smooth' }); }} />
        </div>
      </section>
      <ApplyBand />
    </>
  );
}

function FaqView({ page }: { page: ContentPage }) {
  const [q, setQ] = useState('');
  const shown = page.sections.filter((s) => !q || `${s.heading} ${s.text}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Hero page={page} icon={<HelpCircle size={15} aria-hidden="true" />} />
      <section className="section">
        <div className="container narrow">
          {page.sections.length > 4 && (
            <label className="inline-search"><Search size={17} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer les questions" aria-label="Filtrer les questions" data-testid="input-faq-filter" /></label>
          )}
          <div className="faq">
            {shown.map((s, i) => (
              <details key={`${s.heading}-${i}`} open={i === 0 && !q} data-testid={`faq-item-${i}`}>
                <summary>{s.heading || page.title}</summary>
                <Paras text={s.text} />
              </details>
            ))}
          </div>
          {shown.length === 0 && <Empty icon={<HelpCircle size={22} />} title="Aucune question ne correspond">Reformulez ou contactez l’équipe.</Empty>}
        </div>
      </section>
      <ChildList path={page.path} />
      <ApplyBand />
    </>
  );
}

function GlossaryTerm({ page }: { page: ContentPage }) {
  return (
    <>
      <Hero page={page} icon={<BookOpen size={15} aria-hidden="true" />} />
      <section className="section">
        <div className="container narrow">
          <div className="def-card">
            <span className="def-letter" aria-hidden="true">{page.title.charAt(0).toUpperCase()}</span>
            <Sections page={page} />
          </div>
          <GlossaryLinks />
        </div>
      </section>
    </>
  );
}

function GlossaryLinks() {
  const params = { kind: 'category', limit: 500 };
  const q = useListContent(params, { query: { queryKey: getListContentQueryKey(params) } });
  const idx = (q.data?.items ?? []).find((i) => GLOSS_RX.test(i.path) && i.kind === 'category');
  return <p className="more-link"><Link href={idx?.path ?? '/recherche?kind=glossary'}>Voir tout le lexique <ArrowRight size={14} /></Link></p>;
}

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

function GlossaryIndex({ page }: { page: ContentPage }) {
  const params = { kind: 'glossary', limit: 500 };
  const list = useListContent(params, { query: { queryKey: getListContentQueryKey(params) } });
  const [letter, setLetter] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const terms = useMemo(() => (list.data?.items ?? []).slice().sort((a, b) => a.title.localeCompare(b.title, 'fr')), [list.data]);
  const letters = useMemo(() => new Set(terms.map((t) => norm(t.title).charAt(0))), [terms]);
  const shown = terms.filter((t) => (!letter || norm(t.title).startsWith(letter)) && (!q || norm(`${t.title} ${t.summary}`).includes(norm(q))));
  return (
    <>
      <Hero page={page} icon={<BookOpen size={15} aria-hidden="true" />} />
      <section className="section">
        <div className="container">
          <div className="alpha" role="toolbar" aria-label="Filtrer par lettre">
            <button type="button" className={!letter ? 'is-on' : ''} onClick={() => setLetter(null)} data-testid="button-letter-all">Tout</button>
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((L) => (
              <button key={L} type="button" disabled={!letters.has(L)} className={letter === L ? 'is-on' : ''} onClick={() => setLetter(L)} aria-pressed={letter === L} data-testid={`button-letter-${L}`}>{L}</button>
            ))}
          </div>
          <label className="inline-search"><Search size={17} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un terme (TAEG, usure, rétractation…)" aria-label="Chercher un terme" data-testid="input-glossary-search" /></label>
          {list.isLoading ? <Skel lines={6} /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
            : shown.length === 0 ? <Empty icon={<BookOpen size={22} />} title="Aucun terme trouvé">Essayez une autre lettre ou un autre mot.</Empty>
            : <dl className="gloss">{shown.map((t) => (
              <div key={t.path}><dt><Link href={t.path} data-testid={`link-term-${t.path}`}>{t.title}</Link></dt><dd>{t.summary}</dd></div>
            ))}</dl>}
        </div>
      </section>
    </>
  );
}

function ArticleView({ page }: { page: ContentPage }) {
  const params = { kind: 'post', limit: 4 };
  const rel = useListContent(params, { query: { queryKey: getListContentQueryKey(params) } });
  const words = page.sections.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
  const related = (rel.data?.items ?? []).filter((i) => i.path !== page.path).slice(0, 3);
  return (
    <>
      <Hero page={page} icon={<BookOpen size={15} aria-hidden="true" />}>
        <p className="meta-line"><Clock3 size={14} aria-hidden="true" /> {Math.max(1, Math.round(words / 220))} min de lecture</p>
      </Hero>
      <section className="section">
        <div className="container article-grid">
          <div>
            {PARTNER_RX.test(page.path) && <PartnerNotice />}
            <Sections page={page} />
            <div className="notice soft"><Info size={20} aria-hidden="true" /><p>Contenu d’information générale. Il ne constitue ni un conseil personnalisé ni une offre de crédit.</p></div>
          </div>
          <Toc page={page} />
        </div>
      </section>
      {related.length > 0 && (
        <section className="section tint"><div className="container"><h2 className="group-title">À lire aussi</h2><CardGrid items={related} /><p className="more-link"><Link href="/guides/">Tous les guides <ArrowRight size={14} /></Link></p></div></section>
      )}
      <ApplyBand />
    </>
  );
}

