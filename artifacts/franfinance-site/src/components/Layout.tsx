import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowRight, Calculator, ChevronDown, Menu, X } from 'lucide-react';
import { HashLink } from '@/components/HashLink';
import { credits, creditHref, groups } from '@/data';

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Globalpartnersky, accueil">
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span className="brand-text">Globalpartner<b>sky</b></span>
    </Link>
  );
}

function MegaMenu({ onNavigate, onEnter, onLeave }: { onNavigate: () => void; onEnter: () => void; onLeave: () => void }) {
  const [loc] = useLocation();
  return (
    <div className="mega" id="mega-solutions" data-testid="mega-menu" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {groups.map((g) => (
        <div className="mega-group" key={g.id}>
          <h3 className="mega-title">{g.title}</h3>
          <ul className="mega-grid">
            {credits.filter((c) => c.group === g.id).map(({ slug, label, Icon }) => (
              <li key={slug}>
                <Link href={creditHref(slug)} onClick={onNavigate} data-testid={`mega-link-${slug}`}
                  className={`mega-item${loc.startsWith(`/solutions-credits/${slug}`) ? ' is-active' : ''}`}>
                  <span className="mega-icon"><Icon size={26} strokeWidth={1.6} aria-hidden="true" /></span>
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="mega-foot">
        <span>Contenus d’information indépendants. Aucune offre de crédit n’est proposée sur ce site.</span>
        <Link href="/simulation" onClick={onNavigate}>Estimer une mensualité <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [acc, setAcc] = useState<string | null>('pret');
  const timer = useRef<number | undefined>(undefined);
  const btn = useRef<HTMLButtonElement>(null);
  const [loc] = useLocation();

  const enter = () => { window.clearTimeout(timer.current); setOpen(true); };
  const leave = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), 180); };
  const close = () => { window.clearTimeout(timer.current); setOpen(false); setMobile(false); };

  useEffect(() => { close(); }, [loc]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (open) btn.current?.focus(); setOpen(false); setMobile(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <div className="warning-bar">Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.</div>
      <header className="site-header">
        <div className="container header-main">
          <Brand />
          <nav className="desktop-nav" aria-label="Navigation principale">
            <div className="nav-solutions" onMouseEnter={enter} onMouseLeave={leave}>
              <button ref={btn} type="button" className={`nav-link${open ? ' is-open' : ''}`} aria-expanded={open}
                aria-controls="mega-solutions" data-testid="button-solutions" onClick={enter}>
                Nos solutions <ChevronDown size={15} aria-hidden="true" />
              </button>
            </div>
            <HashLink id="methode" className="nav-link">Notre méthode</HashLink>
            <HashLink id="reperes" className="nav-link">Repères</HashLink>
            <HashLink id="questions" className="nav-link">Questions</HashLink>
          </nav>
          <Link href="/simulation" className="header-cta" data-testid="link-simulation-header">
            <Calculator size={16} aria-hidden="true" /> Simuler
          </Link>
          <button type="button" className="menu-toggle" aria-label={mobile ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobile} aria-controls="nav-mobile" data-testid="button-mobile-menu" onClick={() => setMobile((m) => !m)}>
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <>
            <div className="mega-backdrop" onClick={close} data-testid="mega-backdrop" />
            <div className="container mega-wrap"><MegaMenu onNavigate={close} onEnter={enter} onLeave={leave} /></div>
          </>
        )}
        {mobile && (
          <nav className="mobile-menu" id="nav-mobile" aria-label="Navigation mobile" data-testid="mobile-menu">
            {groups.map((g) => (
              <div className="acc" key={g.id}>
                <button type="button" className="acc-btn" aria-expanded={acc === g.id} aria-controls={`acc-${g.id}`}
                  data-testid={`accordion-${g.id}`} onClick={() => setAcc(acc === g.id ? null : g.id)}>
                  {g.title} <ChevronDown size={18} aria-hidden="true" />
                </button>
                {acc === g.id && (
                  <ul id={`acc-${g.id}`} className="acc-list">
                    {credits.filter((c) => c.group === g.id).map(({ slug, label, Icon }) => (
                      <li key={slug}><Link href={creditHref(slug)} onClick={close}><Icon size={18} aria-hidden="true" /> {label}</Link></li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <HashLink id="methode" onClick={close} className="mobile-plain">Notre méthode</HashLink>
            <HashLink id="reperes" onClick={close} className="mobile-plain">Repères</HashLink>
            <HashLink id="questions" onClick={close} className="mobile-plain">Questions</HashLink>
            <Link href="/simulation" onClick={close} className="button button-red">Estimer une mensualité <ArrowRight size={16} /></Link>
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
            <p>Des informations pour comprendre le crédit à la consommation et préparer vos projets en France.</p>
          </div>
          {groups.map((g) => (
            <div className="footer-col" key={g.id}>
              <h3>{g.title}</h3>
              {credits.filter((c) => c.group === g.id).map((c) => <Link key={c.slug} href={creditHref(c.slug)}>{c.label}</Link>)}
            </div>
          ))}
          <div className="footer-col">
            <h3>Outils</h3>
            <Link href="/simulation">Calculateur pédagogique</Link>
            <HashLink id="methode">Notre méthode</HashLink>
            <HashLink id="questions">Questions fréquentes</HashLink>
          </div>
        </div>
        <div className="footer-bottom">
          <p><strong>Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.</strong> Les pages de ce site présentent des informations générales et des estimations pédagogiques, sans offre de financement ni transmission de demande de crédit. Aucune donnée bancaire n’est demandée. Les contenus ne constituent pas un conseil personnalisé.</p>
          <span>© {new Date().getFullYear()} Globalpartnersky</span>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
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
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <Header />
      <main id="contenu">{children}</main>
      <Footer />
    </div>
  );
}
