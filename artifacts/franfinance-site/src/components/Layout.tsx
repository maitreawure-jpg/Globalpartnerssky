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
  { href: '/personal-loan/', label: "Henkilökohtainen laina" },
  { href: '/rachat-credit/', label: "Lainojen yhdistäminen" },
  { href: '/assurances/', label: "Vakuutukset" },
  { href: '/guides/', label: "Oppaat" },
  { href: '/vos-projets/', label: "Projektisi" },
  { href: '/contactez-nous/', label: "Yhteystiedot" },
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="KL-FINANCE, etusivu">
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
        <span>Tiimimme käsittelee jätetyn hakemuksen: se ei ole rahoitustarjous eikä lainasopimus.</span>
        <span className="mega-foot-links">
          <Link href="/simulation" onClick={onNavigate}>Arvioi kuukausierä</Link>
          <Link href="/demande-credit" onClick={onNavigate}>Valmistele hakemukseni<ArrowRight size={14} aria-hidden="true" /></Link>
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
        <Link href="/sign-in" className="acct-link" onClick={onNavigate} data-testid="link-signin"><UserRound size={16} aria-hidden="true" /> <span className="acct-t">Kirjaudu sisään</span></Link>
        <Link href="/demande-credit" className="header-cta" onClick={onNavigate} data-testid="link-apply-header"><FileText size={16} aria-hidden="true" /> Tee hakemus</Link>
      </div>
    );
  }
  return (
    <div className="acct">
      {isStaff(me) && <Link href="/equipe" className="acct-link" onClick={onNavigate} data-testid="link-team"><Briefcase size={16} aria-hidden="true" /> <span className="acct-t">Tiimi</span></Link>}
      <Link href="/espace-client" className="header-cta" onClick={onNavigate} data-testid="link-client-space"><UserRound size={16} aria-hidden="true" /> Oma tila</Link>
      <button type="button" className="acct-out" aria-label="Kirjaudu ulos" title="Kirjaudu ulos" data-testid="button-signout"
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
      <div className="warning-bar">Luotto sitouttaa sinut ja se on maksettava takaisin. Tarkista takaisinmaksukykysi ennen sitoutumista.</div>
      <header className="site-header">
        <div className="container header-main">
          <Brand />
          <nav className="desktop-nav" aria-label="Päävalikko">
            <div className="nav-solutions" onMouseEnter={enter} onMouseLeave={leave}>
              <button ref={btn} type="button" className={`nav-link${open ? ' is-open' : ''}`} aria-expanded={open}
                aria-controls="mega-solutions" data-testid="button-solutions" onClick={enter}>
                Luotot<ChevronDown size={15} aria-hidden="true" />
              </button>
            </div>
            {mainNav.map((n) => (
              <Link key={n.href} href={n.href} className={`nav-link${loc.startsWith(n.href.replace(/\/$/, '')) ? ' is-current' : ''}`} data-testid={`nav-${n.href.replace(/\//g, '')}`}>{n.label}</Link>
            ))}
          </nav>
          <Link href="/recherche" className="icon-btn" aria-label="Etsi sivustolta" data-testid="link-search"><Search size={18} /></Link>
          <div className="header-acct"><Account /></div>
          <button type="button" className="menu-toggle" aria-label={mobile ? "Sulje valikko" : "Avaa valikko"}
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
          <nav className="mobile-menu" id="nav-mobile" aria-label="Mobiilivalikko" data-testid="mobile-menu">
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
            <Link href="/simulation" onClick={close} className="mobile-plain">Kuukausierälaskuri</Link>
            <Link href="/recherche" onClick={close} className="mobile-plain">Etsi</Link>
            <div className="mobile-acct"><Account onNavigate={close} /></div>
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
            <p>Oppaita kulutusluottoihin, opettavainen laskuri ja KL-FINANCE-tiimin käsittelemät luottohakemukset.</p>
            <Link href="/demande-credit" className="footer-cta">Valmistele hakemukseni<ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {groups.map((g) => (
            <div className="footer-col" key={g.id}>
              <h3>{g.title}</h3>
              {credits.filter((c) => c.group === g.id).map((c) => <Link key={c.slug} href={creditHref(c.slug)}>{c.label}</Link>)}
            </div>
          ))}
          <div className="footer-col">
            <h3>Palvelut</h3>
            {mainNav.slice(0, 5).map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
            <Link href="/simulation">Opettavainen laskuri</Link>
            <Link href="/espace-client">Asiakastila</Link>
          </div>
          <div className="footer-col">
            <h3>Ohje ja tiedot</h3>
            <Link href="/contactez-nous/">Ota yhteyttä</Link>
            <Link href="/etre-rappele-conseiller-franfinance/">Pyydä takaisinsoittoa</Link>
            <Link href="/reclamations/">Reklamaatiot</Link>
            {legal.map((l) => <Link key={l.path} href={l.path}>{l.title}</Link>)}
            <Link href="/gestion-des-cookies/">Evästeiden hallinta</Link>
            <Link href="/plan-du-site/">Sivukartta</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p><strong>Luotto sitouttaa sinut ja se on maksettava takaisin. Tarkista takaisinmaksukykysi ennen sitoutumista.</strong> Hakemuksen tiedot (identiteetti, budjetti, liitteet, viestit) ovat vain hakemuksen omistajan ja tiimin jäsenten käytettävissä. Liitteet säilytetään yksityisessä tilassa ilman julkisia linkkejä. KL-FINANCE ei koskaan kysy pankkitunnuksiasi. Käsitelty hakemus tai myönteinen lausunto eivät muodosta lainatarjousta tai -sopimusta. KL-FINANCE ei ole sidoksissa mihinkään sivuston vanhoissa osoitteissa mainittuihin luottolaitoksiin.</p>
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
      <a className="skip-link" href="#contenu">Siirry sisältöön</a>
      <Header />
      <main id="contenu">{children}</main>
      <Footer />
      <CookieBanner />
    </div>
  );
}
