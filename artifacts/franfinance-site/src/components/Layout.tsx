import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { useClerk } from '@clerk/react';
import { ArrowRight, ChevronDown, FileText, LogOut, Menu, Search, UserRound, X, Briefcase } from 'lucide-react';
import { useListContent } from '@workspace/api-client-react';
import { credits, creditHref, groups } from '@/data';
import { useMe, isStaff } from '@/components/Guards';
import { CookieBanner } from '@/components/CookieBanner';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const mainNav = [
  { href: '/rachat-credit/', label: 'Rachat de crédit' },
  { href: '/assurances/', label: 'Assurances' },
  { href: '/guides/', label: 'Guides' },
  { href: '/vos-projets/', label: 'Vos projets' },
  { href: '/contactez-nous/', label: 'Contact' },
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="KL-FINANCE, accueil">
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span className="brand-text">KL-<b>FINANCE</b></span>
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
        <span>Une demande déposée est étudiée par notre équipe : ce n’est ni une offre ni un accord de crédit.</span>
        <span className="mega-foot-links">
          <Link href="/simulation" onClick={onNavigate}>Estimer une mensualité</Link>
          <Link href="/demande-credit" onClick={onNavigate}>Préparer ma demande <ArrowRight size={14} aria-hidden="true" /></Link>
        </span>
      </div>
    </div>
  );
}

function Account({ onNavigate }: { onNavigate?: () => void }) {
  const { isSignedIn, authLoaded, me } = useMe();
  const { signOut } = useClerk();
  if (!authLoaded) return <span className="acct-skel" aria-hidden="true" />;
  if (!isSignedIn) {
    return (
      <div className="acct">
        <Link href="/sign-in" className="acct-link" onClick={onNavigate} data-testid="link-signin"><UserRound size={16} aria-hidden="true" /> <span className="acct-t">Connexion</span></Link>
        <Link href="/demande-credit" className="header-cta" onClick={onNavigate} data-testid="link-apply-header"><FileText size={16} aria-hidden="true" /> Faire une demande</Link>
      </div>
    );
  }
  return (
    <div className="acct">
      {isStaff(me) && <Link href="/equipe" className="acct-link" onClick={onNavigate} data-testid="link-team"><Briefcase size={16} aria-hidden="true" /> <span className="acct-t">Équipe</span></Link>}
      <Link href="/espace-client" className="header-cta" onClick={onNavigate} data-testid="link-client-space"><UserRound size={16} aria-hidden="true" /> Mon espace</Link>
      <button type="button" className="acct-out" aria-label="Se déconnecter" title="Se déconnecter" data-testid="button-signout"
        onClick={async () => {
          const response = await fetch(`${base}/api/auth/logout`, { method: 'POST', credentials: 'same-origin' });
          if (!response.ok) return;
          await signOut({ redirectUrl: base || '/' });
        }}><LogOut size={17} /></button>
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
                Crédits <ChevronDown size={15} aria-hidden="true" />
              </button>
            </div>
            {mainNav.map((n) => (
              <Link key={n.href} href={n.href} className={`nav-link${loc.startsWith(n.href.replace(/\/$/, '')) ? ' is-current' : ''}`} data-testid={`nav-${n.href.replace(/\//g, '')}`}>{n.label}</Link>
            ))}
          </nav>
          <Link href="/recherche" className="icon-btn" aria-label="Rechercher sur le site" data-testid="link-search"><Search size={18} /></Link>
          <div className="header-acct"><Account /></div>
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
            {mainNav.map((n) => <Link key={n.href} href={n.href} onClick={close} className="mobile-plain">{n.label}</Link>)}
            <Link href="/simulation" onClick={close} className="mobile-plain">Calculateur de mensualité</Link>
            <Link href="/recherche" onClick={close} className="mobile-plain">Rechercher</Link>
            <div className="mobile-acct"><Account onNavigate={close} /></div>
          </nav>
        )}
      </header>
    </>
  );
}

const LEGAL_RX = /mentions|confidentialit|donn[ée]es personnelles|cookies?|s[ée]curit|accessibilit|conditions|cgu|l[ée]gal/i;

export function Footer() {
  const { data } = useListContent({ limit: 500 }, { query: { staleTime: 5 * 60_000, queryKey: ['/api/content', { limit: 500 }] } });
  const legal = useMemo(() => (data?.items ?? []).filter((i) => i.kind === 'page' && LEGAL_RX.test(i.title)).slice(0, 7), [data]);
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>Guides du crédit à la consommation, calculateur pédagogique et demandes de crédit étudiées par l’équipe KL-FINANCE.</p>
            <Link href="/demande-credit" className="footer-cta">Préparer ma demande <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {groups.map((g) => (
            <div className="footer-col" key={g.id}>
              <h3>{g.title}</h3>
              {credits.filter((c) => c.group === g.id).map((c) => <Link key={c.slug} href={creditHref(c.slug)}>{c.label}</Link>)}
            </div>
          ))}
          <div className="footer-col">
            <h3>Services</h3>
            {mainNav.slice(0, 4).map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
            <Link href="/simulation">Calculateur pédagogique</Link>
            <Link href="/espace-client">Espace client</Link>
          </div>
          <div className="footer-col">
            <h3>Aide et informations</h3>
            <Link href="/contactez-nous/">Nous contacter</Link>
            <Link href="/etre-rappele-conseiller-franfinance/">Être rappelé</Link>
            <Link href="/reclamations/">Réclamations</Link>
            {legal.map((l) => <Link key={l.path} href={l.path}>{l.title}</Link>)}
            <Link href="/gestion-des-cookies/">Gestion des cookies</Link>
            <Link href="/plan-du-site/">Plan du site</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p><strong>Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.</strong> Les informations d’un dossier (identité, budget, pièces justificatives, messages) ne sont accessibles qu’à son titulaire connecté et aux membres autorisés de l’équipe chargée de l’étudier. Les pièces sont conservées dans un espace privé, sans lien public. KL-FINANCE ne demande jamais vos identifiants bancaires. Une demande étudiée ou un avis favorable ne constituent pas une offre ni un contrat de crédit. KL-FINANCE n’est affilié à aucun établissement de crédit cité sur d’anciennes adresses du site.</p>
          <span>© {new Date().getFullYear()} KL-FINANCE</span>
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
      <CookieBanner />
    </div>
  );
}
