import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowRight, Menu, X } from 'lucide-react';
import { CookieBanner } from '@/components/CookieBanner';

export const mainNav = [
  { href: '/', label: 'Home' },
  { href: '/how-to-apply', label: 'Come fare richiesta' },
  { href: '/about', label: 'Chi siamo' },
  { href: '/contact', label: 'Contatti' },
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Globalpartnersky, home">
      <img className="brand-logo" src={`${import.meta.env.BASE_URL}assets/globalpartnersky-logo.png`} alt="" />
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
          <nav className="desktop-nav" aria-label="Menu principale">
            {mainNav.map((n) => (
              <Link key={n.href} href={n.href} className={`nav-link${(n.href === '/' ? loc === '/' : loc.startsWith(n.href)) ? ' is-current' : ''}`} data-testid={`nav-${n.href.replace(/\//g, '') || 'home'}`}>{n.label}</Link>
            ))}
          </nav>
          <Link href="/espace-client" className="nav-link nav-account" data-testid="link-account-header">Area clienti</Link>
          <Link href="/demande-credit" className="header-cta" data-testid="link-apply-header">Fai una richiesta<ArrowRight size={16} aria-hidden="true" /></Link>
          <button type="button" className="menu-toggle" aria-label={mobile ? "Chiudi il menu" : "Apri il menu"}
            aria-expanded={mobile} aria-controls="nav-mobile" data-testid="button-mobile-menu" onClick={() => setMobile((m) => !m)}>
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mobile && (
          <nav className="mobile-menu" id="nav-mobile" aria-label="Menu per dispositivi mobili" data-testid="mobile-menu">
            {mainNav.map((n) => <Link key={n.href} href={n.href} onClick={close} className="mobile-plain">{n.label}</Link>)}
            <Link href="/espace-client" onClick={close} className="mobile-plain" data-testid="link-account-mobile">Area clienti</Link>
            <Link href="/demande-credit" onClick={close} className="button button-red" data-testid="link-mobile-apply">Fai una richiesta<ArrowRight size={16} aria-hidden="true" /></Link>
          </nav>
        )}
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>Informazioni generali sul credito e un'area clienti sicura per richieste e comunicazioni.</p>
            <Link href="/demande-credit" className="footer-cta">Fai una richiesta<ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          <div className="footer-col">
            <h3>Esplora</h3>
            {mainNav.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
            <Link href="/espace-client">Area clienti</Link>
            <Link href="/demande-credit">Fai una richiesta</Link>
          </div>
          <div className="footer-col">
            <h3>Impostazioni</h3>
            <Link href="/gestion-des-cookies/">Gestione dei cookie</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p><strong>Valuta sempre la tua capacità di rimborso prima di prendere una decisione sul credito.</strong> Non inviare credenziali bancarie o password tramite i moduli. Una richiesta di contatto o una stima indicativa non costituisce un'offerta né un contratto di credito.</p>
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
      <a className="skip-link" href="#contenu">Vai al contenuto</a>
      {!isThankYou && <Header />}
      <main id="contenu">{children}</main>
      {!isThankYou && <Footer />}
      <CookieBanner />
    </div>
  );
}
