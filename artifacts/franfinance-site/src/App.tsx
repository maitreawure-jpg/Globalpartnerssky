import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronRight,
  Clock3,
  FileText,
  House,
  Leaf,
  Menu,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
  CarFront,
  HeartHandshake,
  Armchair,
  CreditCard,
} from 'lucide-react';

const urls = {
  simulator: 'https://www.franfinance.fr/#simulateur-frame',
  personal: 'https://www.franfinance.fr/solutions-credits/credit-personnel/',
  auto: 'https://www.franfinance.fr/solutions-credits/credit-auto/',
  works: 'https://www.franfinance.fr/solutions-credits/pret-travaux/',
  renewable: 'https://www.franfinance.fr/solutions-credits/credit-renouvelable-sans-carte-direct/',
  fitting: 'https://www.franfinance.fr/solutions-credits/credit-amenagement/',
  life: 'https://www.franfinance.fr/solutions-credits/credit-evenement-de-la-vie/',
  eco: 'https://www.franfinance.fr/solutions-credits/pret-eco/',
  guides: 'https://www.franfinance.fr/guides/',
  customer: 'https://mon-espace-client.franfinance.fr/authentification',
  tracking: 'https://espaceclient.franfinance.fr/grenadine/',
  faq: 'https://www.franfinance.fr/guides/faq/',
};

const navItems = [
  ['Nos solutions', '#solutions'],
  ['Pourquoi Franfinance', '#engagements'],
  ['Comment ça marche', '#etapes'],
  ['Nos guides', '#guides'],
];

const offers = [
  {
    title: 'Prêt Projet',
    description: 'La source mentionne une plage de 1 500 € à 75 000 € ; donnée indicative, à vérifier sur le site officiel.',
    href: urls.personal,
    Icon: Wallet,
  },
  {
    title: 'Crédit auto',
    description: 'Pour accompagner votre prochain projet de mobilité.',
    href: urls.auto,
    Icon: CarFront,
  },
  {
    title: 'Prêt Travaux',
    description: 'Pour aménager, rénover ou améliorer votre logement.',
    href: urls.works,
    Icon: House,
  },
  {
    title: 'Crédit renouvelable',
    description: 'Une solution de financement renouvelable, selon les conditions proposées.',
    href: urls.renewable,
    Icon: CreditCard,
  },
  {
    title: 'Aménagement intérieur',
    description: 'Pour repenser votre intérieur et le rendre plus à votre image.',
    href: urls.fitting,
    Icon: Armchair,
  },
  {
    title: 'Événement de la vie',
    description: 'Un accompagnement pour les projets qui comptent dans votre parcours.',
    href: urls.life,
    Icon: HeartHandshake,
  },
];

const guideCards = [
  {
    eyebrow: 'Bien préparer son projet',
    title: 'Les bonnes questions à se poser avant un crédit',
    href: urls.guides,
  },
  {
    eyebrow: 'Le crédit en pratique',
    title: 'Comprendre les étapes d’une demande de financement',
    href: urls.guides,
  },
  {
    eyebrow: 'Vos questions',
    title: 'Retrouvez les réponses dans notre FAQ',
    href: urls.faq,
  },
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

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell" id="accueil">
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <div className="utility-bar">
        <div className="container utility-inner">
          <a href={urls.customer} target="_blank" rel="noreferrer">
            <ShieldCheck size={14} aria-hidden="true" /> Espace client <ArrowUpRight size={12} aria-hidden="true" />
          </a>
          <a href={urls.tracking} target="_blank" rel="noreferrer">
            <FileText size={14} aria-hidden="true" /> Suivi de crédit <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-main">
          <Brand />
          <nav className="desktop-nav" aria-label="Navigation principale">
            {navItems.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <a className="header-cta" href={urls.simulator} target="_blank" rel="noreferrer">
            Découvrir le simulateur <ArrowRight size={15} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="navigation-mobile"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-menu" id="navigation-mobile" aria-label="Navigation mobile">
            {navItems.map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
            <a href={urls.customer} target="_blank" rel="noreferrer" onClick={closeMenu}>Espace client</a>
            <a href={urls.tracking} target="_blank" rel="noreferrer" onClick={closeMenu}>Suivi de crédit</a>
            <a href={urls.simulator} target="_blank" rel="noreferrer" onClick={closeMenu}>Découvrir le simulateur <ArrowRight size={14} /></a>
          </nav>
        )}
      </header>

      <main id="contenu">
        <section className="hero" aria-labelledby="hero-title">
          <div className="container">
            <div className="hero-wrap">
              <div className="hero-copy reveal">
                <div className="eyebrow">À vos côtés, tout simplement</div>
                <h1 id="hero-title">Les projets qui comptent <em>méritent d’avancer.</em></h1>
                <p>Un nouveau départ, un intérieur à transformer, une voiture à choisir… Franfinance vous accompagne pour envisager votre projet avec clarté.</p>
                <div className="hero-actions">
                  <a className="button button-red" href={urls.simulator} target="_blank" rel="noreferrer">
                    Accéder au simulateur <ArrowRight size={16} aria-hidden="true" />
                  </a>
                  <a className="button button-outline" href="#solutions">
                    Voir les solutions <ArrowDownRight size={16} aria-hidden="true" />
                  </a>
                </div>
                <div className="hero-note">Le simulateur officiel s’ouvre sur franfinance.fr. Aucune donnée financière n’est recueillie ici.</div>
              </div>
              <div className="hero-visual">
                <img src="/franfinance-hero.png" alt="Un couple imagine la rénovation lumineuse de son logement" />
                <div className="hero-label">
                  <strong>Un projet, à votre façon.</strong>
                  <span>Des repères utiles pour avancer sereinement.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-band" aria-label="Les engagements Franfinance">
          <div className="container trust-inner">
            <div className="trust-head">
              <strong>La confiance se construit</strong>
              <span>Un accompagnement reconnu et accessible</span>
            </div>
            <div className="trust-item">
              <BadgeCheck size={25} aria-hidden="true" />
              <div><b>Élu Service Client de l’Année 2026</b><span>Catégorie Organisme de crédit*</span></div>
            </div>
            <div className="trust-item">
              <Clock3 size={23} aria-hidden="true" />
              <div><b>À l’écoute de vos besoins</b><span>Des réponses et des repères clairs</span></div>
            </div>
            <div className="trust-item">
              <HeartHandshake size={24} aria-hidden="true" />
              <div><b>Un accompagnement humain</b><span>À chaque étape de votre projet</span></div>
            </div>
          </div>
        </section>

        <section className="section" id="solutions" aria-labelledby="solutions-title">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">À chacun son projet</div>
                <h2 id="solutions-title">Une solution pour<br />chaque envie d’avancer.</h2>
              </div>
              <p>Découvrez les solutions de crédit proposées par Franfinance. Le détail des conditions est à retrouver sur les pages officielles dédiées.</p>
            </div>
            <div className="solutions-grid">
              {offers.map(({ title, description, href, Icon }) => (
                <a className="solution-card" href={href} key={title} target="_blank" rel="noreferrer">
                  <span className="solution-icon"><Icon size={22} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="card-arrow">Découvrir <ChevronRight size={15} aria-hidden="true" /></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-tint" id="engagements" aria-labelledby="benefits-title">
          <div className="container benefit-layout">
            <div className="benefit-intro">
              <div className="eyebrow">Notre façon de faire</div>
              <h2 className="section-title" id="benefits-title">Le crédit, sans détour.</h2>
              <p>Faire avancer un projet commence par des informations compréhensibles et un parcours pensé pour vous.</p>
              <a className="button button-link" href={urls.guides} target="_blank" rel="noreferrer">
                Nos conseils pour mieux comprendre <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="benefit-list">
              <article className="benefit">
                <span className="benefit-num">01</span>
                <div><h3>De la réactivité</h3><p>Une réponse de principe immédiate. Une réponse définitive sous 48 h ouvrées, selon les indications publiées par Franfinance (1).</p></div>
              </article>
              <article className="benefit">
                <span className="benefit-num">02</span>
                <div><h3>De la simplicité</h3><p>Des étapes présentées clairement pour savoir où vous en êtes et ce qui vous attend.</p></div>
              </article>
              <article className="benefit">
                <span className="benefit-num">03</span>
                <div><h3>De la fiabilité</h3><p>Un organisme de crédit engagé à vous accompagner avec sérieux, transparence et attention.</p></div>
              </article>
            </div>
          </div>
        </section>

        <section className="section steps-section" id="etapes" aria-labelledby="steps-title">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Un parcours en quatre temps</div>
                <h2 id="steps-title">Vous gardez le fil,<br />du premier clic à la suite.</h2>
              </div>
              <p>Le détail du parcours et les conditions de financement sont consultables sur le site officiel Franfinance.</p>
            </div>
            <div className="steps-grid">
              <article className="step">
                <div className="step-dot">01</div>
                <h3>Choisissez votre projet</h3>
                <p>Identifiez la solution qui correspond à votre besoin.</p>
              </article>
              <article className="step">
                <div className="step-dot">02</div>
                <h3>Découvrez les options</h3>
                <p>Consultez le simulateur officiel pour explorer les modalités présentées.</p>
              </article>
              <article className="step">
                <div className="step-dot">03</div>
                <h3>Complétez votre demande</h3>
                <p>Retrouvez les informations et justificatifs demandés dans le parcours officiel.</p>
              </article>
              <article className="step">
                <div className="step-dot">04</div>
                <h3>Suivez votre dossier</h3>
                <p>Consultez les étapes de votre demande depuis l’espace de suivi Franfinance.</p>
              </article>
            </div>
            <div className="step-small">(1) Délais communiqués par Franfinance sur sa page de référence ; susceptibles d’évoluer. Voir les conditions en vigueur sur le site officiel.</div>
          </div>
        </section>

        <section className="section" id="transition" aria-labelledby="energy-title">
          <div className="container">
            <div className="energy-panel">
              <div className="energy-copy">
                <div className="eyebrow"><Leaf size={14} aria-hidden="true" /> Pour un habitat qui évolue</div>
                <h2 id="energy-title">La transition énergétique, projet après projet.</h2>
                <p>Isolation, équipements ou rénovation énergétique : découvrez le Prêt Éco et les informations disponibles pour vos projets d’amélioration de l’habitat.</p>
                <a className="button button-red" href={urls.eco} target="_blank" rel="noreferrer">
                  Découvrir le Prêt Éco <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="energy-art">
                <img src="/franfinance-hero.png" alt="" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        <section className="section guides-section" id="guides" aria-labelledby="guides-title">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Pour avancer bien informé</div>
                <h2 id="guides-title">Des réponses avant<br />de prendre une décision.</h2>
              </div>
              <p>Des ressources pour mieux comprendre le crédit, préparer votre projet et trouver les informations utiles.</p>
            </div>
            <div className="guide-grid">
              {guideCards.map((card) => (
                <a className="guide-card" href={card.href} key={card.title} target="_blank" rel="noreferrer">
                  <div>
                    <span className="guide-tag">{card.eyebrow}</span>
                    <h3>{card.title}</h3>
                  </div>
                  <span className="guide-link">Lire les ressources <ArrowRight size={16} aria-hidden="true" /></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <aside className="help-strip">
          <div className="container help-inner">
            <div>
              <h2>Besoin d’un repère ?</h2>
              <p>Consultez les questions fréquentes et les guides Franfinance.</p>
            </div>
            <a className="button button-outline" href={urls.faq} target="_blank" rel="noreferrer">
              Consulter la FAQ <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </aside>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <Brand />
              <p>À vos côtés pour accompagner les projets personnels, les travaux et les projets de mobilité.</p>
            </div>
            <div className="footer-col">
              <h3>Nos solutions</h3>
              <a href={urls.personal} target="_blank" rel="noreferrer">Prêt Projet</a>
              <a href={urls.auto} target="_blank" rel="noreferrer">Crédit auto</a>
              <a href={urls.works} target="_blank" rel="noreferrer">Prêt Travaux</a>
              <a href={urls.renewable} target="_blank" rel="noreferrer">Crédit renouvelable</a>
              <a href={urls.fitting} target="_blank" rel="noreferrer">Aménagement intérieur</a>
              <a href={urls.life} target="_blank" rel="noreferrer">Événement de la vie</a>
            </div>
            <div className="footer-col">
              <h3>À votre service</h3>
              <a href={urls.customer} target="_blank" rel="noreferrer">Espace client</a>
              <a href={urls.tracking} target="_blank" rel="noreferrer">Suivi de crédit</a>
              <a href={urls.guides} target="_blank" rel="noreferrer">Guides et services</a>
              <a href={urls.faq} target="_blank" rel="noreferrer">Questions fréquentes</a>
            </div>
            <div className="footer-col">
              <h3>À découvrir</h3>
              <a href={urls.eco} target="_blank" rel="noreferrer">Prêt Éco</a>
              <a href={urls.simulator} target="_blank" rel="noreferrer">Simulateur officiel</a>
              <a href="#engagements">Nos engagements</a>
              <a href="#etapes">Les étapes</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>Tout crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager. Les informations présentées sur cette page sont données à titre indicatif et ne constituent ni une offre de crédit, ni un conseil personnalisé. Toute demande est soumise à l’étude et à l’acceptation de Franfinance, selon les conditions en vigueur. Les mentions et délais reproduits depuis la source d’inspiration sont à vérifier sur le site officiel. *Distinction « Élu Service Client de l’Année 2026 », catégorie Organisme de crédit, mentionnée sur la page source ; informations et méthodologie à consulter auprès de l’organisateur.</p>
            <a href="https://www.franfinance.fr/" target="_blank" rel="noreferrer">Site officiel Franfinance <ArrowUpRight size={12} aria-hidden="true" /></a>
          </div>
        </div>
      </footer>
      <div className="mobile-action">
        <a className="button button-red" href={urls.simulator} target="_blank" rel="noreferrer">
          Accéder au simulateur officiel <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export default App;
