import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useListContent } from '@workspace/api-client-react';
import { CookieBanner } from '@/components/CookieBanner';

export const mainNav = [
  { href: '/', label: 'Etusivu' },
  { href: '/how-to-apply', label: 'Näin haet' },
  { href: '/about', label: 'Tietoa meistä' },
  { href: '/contact', label: 'Ota yhteyttä' },
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Globalpartnersky, etusivu">
      <svg className="brand-mark-svg" viewBox="0 0 40 40" aria-hidden="true">
        <circle className="mark-bg" cx="20" cy="20" r="19" />
        <g className="globe" fill="none" strokeWidth="1.8" strokeLinecap="round">
          <ellipse cx="20" cy="20" rx="11.5" ry="13" />
          <path d="M8.8 20h22.4M12.5 13.5c4.8 3.1 10.2 3.1 15 0M12.5 26.5c4.8-3.1 10.2-3.1 15 0" />
          <path className="network-lines" d="M8.7 20 20 7l11.3 13M8.7 20l11.3 13 11.3-13" />
        </g>
        <g className="nodes">
          <circle cx="8.7" cy="20" r="2.4" />
          <circle cx="31.3" cy="20" r="2.4" />
          <circle cx="20" cy="7" r="2.2" />
        </g>
      </svg>
      <span className="brand-text">Globalpartnersky</span>
    </Link>
  );
}

export function Header() {
  const [mobile, setMobile] = useState(false);
  const [loc] = useLocation();
  const close = () => setMobile(false);

  useEffect(() => { close(); }, [loc]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobile(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="site-header">
        <div className="container header-main">
          <Brand />
          <nav className="desktop-nav" aria-label="Päävalikko">
            {mainNav.map((n) => (
              <Link key={n.href} href={n.href} className={`nav-link${(n.href === '/' ? loc === '/' : loc.startsWith(n.href)) ? ' is-current' : ''}`} data-testid={`nav-${n.href.replace(/\//g, '') || 'home'}`}>{n.label}</Link>
            ))}
          </nav>
          <Link href="/demande-credit" className="header-cta" data-testid="link-apply-header">Hae nyt<ArrowRight size={16} aria-hidden="true" /></Link>
          <button type="button" className="menu-toggle" aria-label={mobile ? "Sulje valikko" : "Avaa valikko"}
            aria-expanded={mobile} aria-controls="nav-mobile" data-testid="button-mobile-menu" onClick={() => setMobile((m) => !m)}>
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mobile && (
          <nav className="mobile-menu" id="nav-mobile" aria-label="Mobiilivalikko" data-testid="mobile-menu">
            {mainNav.map((n) => <Link key={n.href} href={n.href} onClick={close} className="mobile-plain">{n.label}</Link>)}
            <Link href="/demande-credit" onClick={close} className="button button-red" data-testid="link-mobile-apply">Hae nyt<ArrowRight size={16} aria-hidden="true" /></Link>
          </nav>
        )}
      </header>
    </>
  );
}

const LEGAL_RX = /tietosuoja|henkilötiet|eväste|saavutettavu|oikeudell|käyttöehdot|mentions|confidentialit|cookies?|accessibilit|conditions|cgu|l[ée]gal/i;

export function Footer() {
  const { data } = useListContent({ limit: 500 }, { query: { staleTime: 5 * 60_000, queryKey: ['/api/content', { limit: 500 }] } });
  const legal = useMemo(() => (data?.items ?? []).filter((i) => i.kind === 'page' && LEGAL_RX.test(`${i.title} ${i.path}`)).slice(0, 7), [data]);
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>Yleistietoa rahoituksesta ja mahdollisuus lähettää yhteydenottopyyntö suoraan verkkosivustolta.</p>
            <Link href="/demande-credit" className="footer-cta">Hae nyt<ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          <div className="footer-col">
            <h3>Sivusto</h3>
            {mainNav.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
            <Link href="/demande-credit">Hae nyt</Link>
          </div>
          <div className="footer-col">
            <h3>Tietosuoja ja ehdot</h3>
            {legal.map((l) => <Link key={l.path} href={l.path}>{l.title}</Link>)}
            <Link href="/gestion-des-cookies/">Evästeiden hallinta</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p><strong>Arvioi aina oma takaisinmaksukykysi ennen luottoa koskevaa päätöstä.</strong> Älä lähetä pankkitunnuksia tai salasanoja lomakkeella. Yhteydenottopyyntö tai suuntaa-antava laskelma ei ole lainatarjous eikä sopimus.</p>
          <span>© {new Date().getFullYear()} Globalpartnersky</span>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const isThankYou = loc === '/thank-you' || loc.startsWith('/thank-you?');
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) {
      const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60);
      return () => window.clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [loc]);
  return (
    <div className="site-shell">
      <a className="skip-link" href="#contenu">Siirry sisältöön</a>
      {!isThankYou && <Header />}
      <main id="contenu">{children}</main>
      {!isThankYou && <Footer />}
      <CookieBanner />
    </div>
  );
}
