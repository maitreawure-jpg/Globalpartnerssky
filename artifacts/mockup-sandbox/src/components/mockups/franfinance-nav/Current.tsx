import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import "./_group.css";

const urls = {
  simulator: "https://www.franfinance.fr/#simulateur-frame",
  guides: "https://www.franfinance.fr/guides/",
  customer: "https://mon-espace-client.franfinance.fr/authentification",
  tracking: "https://espaceclient.franfinance.fr/grenadine/",
};

const navItems = [
  ["Nos solutions", "#solutions"],
  ["Pourquoi Franfinance", "#engagements"],
  ["Comment ça marche", "#etapes"],
  ["Nos guides", "#guides"],
];

function Brand() {
  return (
    <a className="brand" href="#accueil" aria-label="Franfinance — accueil">
      <span className="brand-stack">
        <span className="brand-mark">franfinance<i>.</i></span>
        <span className="brand-caption">Ensemble, vos projets avancent</span>
      </span>
    </a>
  );
}

export function Current() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="current-nav-preview" id="accueil">
      <div className="utility-bar">
        <div className="container utility-inner">
          <a href={urls.customer} target="_blank" rel="noreferrer">
            <ShieldCheck size={14} aria-hidden="true" /> Espace client{" "}
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
          <a href={urls.tracking} target="_blank" rel="noreferrer">
            <FileText size={14} aria-hidden="true" /> Suivi de crédit{" "}
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-main">
          <Brand />
          <nav className="desktop-nav" aria-label="Navigation principale">
            {navItems.map(([label, href]) => (
              <a key={href} href={href}>{label}</a>
            ))}
          </nav>
          <a className="header-cta" href={urls.simulator} target="_blank" rel="noreferrer">
            Découvrir le simulateur <ArrowRight size={15} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            aria-controls="navigation-mobile"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-menu" id="navigation-mobile" aria-label="Navigation mobile">
            {navItems.map(([label, href]) => (
              <a key={href} href={href} onClick={closeMenu}>{label}</a>
            ))}
            <a href={urls.customer} target="_blank" rel="noreferrer" onClick={closeMenu}>Espace client</a>
            <a href={urls.tracking} target="_blank" rel="noreferrer" onClick={closeMenu}>Suivi de crédit</a>
            <a href={urls.simulator} target="_blank" rel="noreferrer" onClick={closeMenu}>
              Découvrir le simulateur <ArrowRight size={14} />
            </a>
          </nav>
        )}
      </header>
      <main className="preview-content">
        <span>Franfinance — aperçu de la version actuelle</span>
        <h1>Vos projets méritent une solution claire.</h1>
        <p>La navigation « Nos solutions » mène actuellement à une section de la page d’accueil.</p>
      </main>
    </div>
  );
}
