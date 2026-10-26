import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Bike, Calculator, CarFront, ChevronDown, Hammer, Handshake, Leaf,
  Menu, PlugZap, Sofa, UserRound, UsersRound, WalletCards, WashingMachine, X,
} from "lucide-react";
import "./_proposed.css";

const groups = [
  { title: "Prêts personnels", items: [
    ["Prêt Projet", UserRound], ["Prêt Travaux", Hammer], ["Prêt Éco", Leaf],
    ["Crédit Auto", CarFront], ["Crédit Voiture électrique / hybride", PlugZap], ["Crédit Moto", Bike],
  ] },
  { title: "Crédits renouvelables", items: [
    ["Crédit renouvelable", WalletCards], ["Besoin d’argent immédiat", Handshake],
    ["Crédit Événement de la vie", UsersRound], ["Crédit Aménagement d’intérieur", Sofa],
    ["Crédit électroménager – Hi-Tech", WashingMachine],
  ] },
] as const;

export function Proposed() {
  const [open, setOpen] = useState(true);
  const [mobile, setMobile] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const enter = () => { window.clearTimeout(timer.current); setOpen(true); };
  const leave = () => { timer.current = window.setTimeout(() => setOpen(false), 180); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMobile(false); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  return (
    <div className="gps-preview">
      <div className="warning-bar">Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.</div>
      <header className="site-header">
        <div className="container header-main">
          <a className="brand" href="#" aria-label="Globalpartnersky, accueil">
            <span className="brand-mark" aria-hidden="true"><span /></span>
            <span className="brand-text">Globalpartner<b>sky</b></span>
          </a>
          <nav className="desktop-nav" aria-label="Navigation principale">
            <div onMouseEnter={enter} onMouseLeave={leave}>
              <button type="button" className={`nav-link${open ? " is-open" : ""}`} aria-expanded={open}
                aria-controls="mega-preview" data-testid="button-solutions" onClick={enter}>
                Nos solutions <ChevronDown size={15} aria-hidden="true" />
              </button>
            </div>
            <a className="nav-link" href="#">Notre méthode</a>
            <a className="nav-link" href="#">Repères</a>
            <a className="nav-link" href="#">Questions</a>
          </nav>
          <a className="header-cta" href="#"><Calculator size={16} aria-hidden="true" /> Simuler</a>
          <button type="button" className="menu-toggle" aria-expanded={mobile} aria-label="Menu" onClick={() => setMobile((m) => !m)}>
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <>
            <div className="mega-backdrop" onClick={() => setOpen(false)} />
            <div className="container mega-wrap">
              <div className="mega" id="mega-preview" data-testid="mega-menu" onMouseEnter={enter} onMouseLeave={leave}>
                {groups.map((g) => (
                  <div className="mega-group" key={g.title}>
                    <h3 className="mega-title">{g.title}</h3>
                    <ul className="mega-grid">
                      {g.items.map(([label, Icon], i) => (
                        <li key={label}>
                          <a href="#" className={`mega-item${g.title === "Prêts personnels" && i === 0 ? " is-active" : ""}`} onClick={(e) => { e.preventDefault(); setOpen(false); }}>
                            <span className="mega-icon"><Icon size={26} strokeWidth={1.6} aria-hidden="true" /></span>
                            <span>{label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="mega-foot">
                  <span>Contenus d’information indépendants. Aucune offre de crédit n’est proposée sur ce site.</span>
                  <a href="#">Estimer une mensualité <ArrowRight size={14} aria-hidden="true" /></a>
                </div>
              </div>
            </div>
          </>
        )}
      </header>
      <main className="gps-preview-body">
        <div className="container">
          <span className="eyebrow">Information crédit, en clair</span>
          <h1 style={{ fontSize: "3.6rem", fontWeight: 500 }}>Comprendre son crédit avant de le signer.</h1>
        </div>
      </main>
    </div>
  );
}

export default Proposed;
