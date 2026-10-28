import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, Calculator, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { img } from '@/data';
import './HeroSlider.css';

type Slide = {
  image: string; alt: string; kicker: string; title: string; accent: string; text: string;
  cta: { href: string; label: string }; tone: string;
};

const slides: Slide[] = [
  { image: 'projet-personnel.jpg', alt: 'Un couple prépare son projet à la maison', kicker: 'Prêt projet', title: 'Votre projet mérite', accent: 'un plan clair.', text: 'Préparez votre demande de crédit à votre rythme, déposez vos justificatifs et suivez son étude par l’équipe KL-FINANCE depuis un espace sécurisé.', cta: { href: '/demande-credit', label: 'Préparer ma demande' }, tone: '#ff5a6e' },
  { image: 'travaux-interieur.jpg', alt: 'Une pièce lumineuse en cours de rénovation', kicker: 'Prêt travaux', title: 'Rénover chez soi,', accent: 'chantier par chantier.', text: 'Cuisine, salle de bains, extension : dimensionnez le montant à partir de vos devis et comprenez chaque option avant de vous engager.', cta: { href: '/solutions-credits/pret-travaux/', label: 'Lire le guide travaux' }, tone: '#ffb547' },
  { image: 'transition-energetique.jpg', alt: 'Maison équipée de panneaux solaires sous un ciel clair', kicker: 'Rénovation énergétique', title: 'Consommer moins,', accent: 'financer mieux.', text: 'Isolation, pompe à chaleur, solaire : les bons réflexes pour articuler financement, aides publiques et artisans qualifiés.', cta: { href: '/solutions-credits/pret-eco/', label: 'Découvrir le Prêt Éco' }, tone: '#5ee0a8' },
  { image: 'credit-auto.jpg', alt: 'Une voiture moderne sur une route de campagne', kicker: 'Crédit auto', title: 'La bonne voiture,', accent: 'le bon financement.', text: 'Crédit affecté, prêt personnel ou location : comparez les formules sur leur coût total, pas seulement sur la mensualité.', cta: { href: '/solutions-credits/credit-auto/', label: 'Comparer les formules' }, tone: '#6ec8ff' },
  { image: 'credit-moto.jpg', alt: 'Une moto avec un casque sur une route de campagne', kicker: 'Crédit moto', title: 'Deux-roues,', accent: 'budget maîtrisé.', text: 'Moto, scooter, équipement de sécurité : une durée courte et une assurance anticipée gardent votre projet sur la bonne route.', cta: { href: '/solutions-credits/credit-moto/', label: 'Lire le guide moto' }, tone: '#ff8a4c' },
  { image: 'equipement-tech.jpg', alt: 'Équipements électroniques et électroménagers modernes', kicker: 'Équipement & hi-tech', title: 'Remplacer un appareil', accent: 'sans surpayer.', text: 'Avant de financer un petit montant, estimez le coût total du crédit et comparez-le au prix de l’appareil.', cta: { href: '/simulation', label: 'Estimer une mensualité' }, tone: '#c49bff' },
];

const DELAY = 6500;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [live, setLive] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => { if (mq.matches) setPlaying(false); };
    apply();
    mq.addEventListener('change', apply);
    const vis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => { mq.removeEventListener('change', apply); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const go = useCallback((n: number, user = true) => {
    setIndex((n + slides.length) % slides.length);
    setLive(user);
  }, []);

  const running = playing && !hovered && !focused && !hidden;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(index + 1, false), DELAY);
    return () => window.clearTimeout(t);
  }, [running, index, go]);

  const onBlur = (e: React.FocusEvent) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node)) setFocused(false);
  };

  const s = slides[index];

  return (
    <section
      ref={rootRef}
      className="hs"
      aria-roledescription="carrousel"
      aria-label="Préparer vos projets avec KL-FINANCE"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
      style={{ ['--tone' as string]: s.tone }}
      data-testid="hero-slider"
    >
      <div className="hs-stage">
        {slides.map((sl, i) => {
          const active = i === index;
          return (
            <div
              key={sl.image}
              className={`hs-slide${active ? ' is-active' : ''}`}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${i + 1} sur ${slides.length} : ${sl.kicker}`}
              aria-hidden={!active}
              inert={!active || undefined}
              data-testid={`slide-hero-${i}`}
            >
              <img
                className="hs-img"
                src={img(sl.image)}
                alt={sl.alt}
                width={1600}
                height={1000}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'low'}
                decoding={i === 0 ? 'sync' : 'async'}
              />
              <div className="hs-shade" />
              <div className="container hs-copy">
                <span className="hs-kicker" style={{ ['--tone' as string]: sl.tone }}>{sl.kicker}</span>
                {i === 0 ? (
                  <h1 className="hs-title">{sl.title} <em style={{ color: sl.tone }}>{sl.accent}</em></h1>
                ) : (
                  <h2 className="hs-title">{sl.title} <em style={{ color: sl.tone }}>{sl.accent}</em></h2>
                )}
                <p className="hs-text">{sl.text}</p>
                <div className="hs-actions">
                  <Link href={sl.cta.href} className="button button-red hs-cta" data-testid={`link-hero-cta-${i}`}>{sl.cta.label} <ArrowRight size={17} aria-hidden="true" /></Link>
                  {sl.cta.href !== '/simulation' ? (
                    <Link href="/simulation" className="button button-ghost" data-testid={`link-hero-sim-${i}`}>Simuler <Calculator size={17} aria-hidden="true" /></Link>
                  ) : (
                    <Link href="/demande-credit" className="button button-ghost" data-testid={`link-hero-apply-${i}`}>Préparer ma demande</Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="container hs-bar">
        <p className="hs-note">Une demande étudiée n’est ni une offre ni un accord de financement. Aucun identifiant bancaire demandé.</p>
        <div className="hs-controls">
          <button type="button" className="hs-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Mettre le défilement en pause' : 'Lancer le défilement'} data-testid="button-hero-play">
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
          <button type="button" className="hs-btn" onClick={() => go(index - 1)} aria-label="Diapositive précédente" data-testid="button-hero-prev"><ChevronLeft size={18} aria-hidden="true" /></button>
          <div className="hs-dots">
            {slides.map((sl, i) => (
              <button
                key={sl.image}
                type="button"
                className={`hs-dot${i === index ? ' is-active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Afficher la diapositive ${i + 1} : ${sl.kicker}`}
                aria-current={i === index ? 'true' : undefined}
                data-testid={`button-hero-dot-${i}`}
              >
                <span className={running && i === index ? 'run' : ''} style={{ animationDuration: `${DELAY}ms` }} key={`${index}-${running}`} />
              </button>
            ))}
          </div>
          <button type="button" className="hs-btn" onClick={() => go(index + 1)} aria-label="Diapositive suivante" data-testid="button-hero-next"><ChevronRight size={18} aria-hidden="true" /></button>
          <span className="hs-count" aria-hidden="true">{String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
        </div>
      </div>
      <div className="sr" aria-live={live ? 'polite' : 'off'} aria-atomic="true">{live ? `Diapositive ${index + 1} sur ${slides.length} : ${s.title} ${s.accent}` : ''}</div>
    </section>
  );
}
