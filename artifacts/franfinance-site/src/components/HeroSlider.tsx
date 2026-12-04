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
  { image: 'projet-personnel.jpg', alt: "Una coppia prepara un progetto a casa", kicker: "Prestito per un progetto", title: "Il tuo progetto merita", accent: "un piano chiaro.", text: "Informati sul credito. Accedi prima di inviare la richiesta.", cta: { href: '/demande-credit', label: "Fai una richiesta" }, tone: '#06AED5' },
  { image: 'travaux-interieur.jpg', alt: "Una stanza luminosa in fase di ristrutturazione", kicker: "Prestito per ristrutturazione", title: "Ristruttura casa,", accent: "un progetto alla volta.", text: "Cucina, bagno o ampliamento: definisci l'importo in base ai preventivi e valuta ogni opzione prima di impegnarti.", cta: { href: '/solutions-credits/pret-travaux/', label: "Leggi la guida alle ristrutturazioni" }, tone: '#ffb547' },
  { image: 'transition-energetique.jpg', alt: "Casa con pannelli solari sotto un cielo limpido", kicker: "Riqualificazione energetica", title: "Consuma meno,", accent: "finanzia meglio.", text: "Isolamento, pompe di calore ed energia solare: scopri come coordinare finanziamenti, incentivi pubblici e professionisti qualificati.", cta: { href: '/solutions-credits/pret-eco/', label: "Scopri il prestito per l'efficienza energetica" }, tone: '#5ee0a8' },
  { image: 'credit-auto.jpg', alt: "Un'auto moderna su una strada", kicker: "Prestito auto", title: "L'auto giusta,", accent: "il finanziamento adatto.", text: "Credito finalizzato, prestito personale o leasing: confronta i costi complessivi, non solo la rata mensile.", cta: { href: '/solutions-credits/credit-auto/', label: "Confronta le opzioni" }, tone: '#6ec8ff' },
  { image: 'credit-moto.jpg', alt: "Una moto e un casco su una strada", kicker: "Prestito per moto", title: "Due ruote,", accent: "budget sotto controllo.", text: "Moto, scooter ed equipaggiamento di sicurezza: una durata breve e un'assicurazione adeguata aiutano a gestire il progetto.", cta: { href: '/solutions-credits/credit-moto/', label: "Leggi la guida ai prestiti per moto" }, tone: '#ff8a4c' },
  { image: 'equipement-tech.jpg', alt: "Dispositivi elettronici ed elettrodomestici moderni", kicker: "Elettrodomestici ed elettronica", title: "Sostituisci un dispositivo", accent: "senza pagarlo due volte.", text: "Prima di finanziare un importo ridotto, valuta il costo totale del prestito e confrontalo con il prezzo del dispositivo.", cta: { href: '/simulation', label: "Stima la rata mensile" }, tone: '#c49bff' },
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
      aria-label="Invia una richiesta di contatto a Globalpartnersky"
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
              aria-roledescription="dia"
              aria-label={`${i + 1}/${slides.length}: ${sl.kicker}`}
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
                    <Link href="/simulation" className="button button-ghost" data-testid={`link-hero-sim-${i}`}>Simula<Calculator size={17} aria-hidden="true" /></Link>
                  ) : (
                    <Link href="/demande-credit" className="button button-ghost" data-testid={`link-hero-apply-${i}`}>Fai una richiesta</Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="container hs-bar">
        <p className="hs-note">Una richiesta esaminata non è un'offerta né un contratto di credito. Non chiediamo credenziali bancarie.</p>
        <div className="hs-controls">
          <button type="button" className="hs-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Metti in pausa" : "Avvia la riproduzione"} data-testid="button-hero-play">
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
          <button type="button" className="hs-btn" onClick={() => go(index - 1)} aria-label="Diapositiva precedente" data-testid="button-hero-prev"><ChevronLeft size={18} aria-hidden="true" /></button>
          <div className="hs-dots">
            {slides.map((sl, i) => (
              <button
                key={sl.image}
                type="button"
                className={`hs-dot${i === index ? ' is-active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Mostra diapositiva ${i + 1}: ${sl.kicker}`}
                aria-current={i === index ? 'true' : undefined}
                data-testid={`button-hero-dot-${i}`}
              >
                <span className={running && i === index ? 'run' : ''} style={{ animationDuration: `${DELAY}ms` }} key={`${index}-${running}`} />
              </button>
            ))}
          </div>
          <button type="button" className="hs-btn" onClick={() => go(index + 1)} aria-label="Diapositiva successiva" data-testid="button-hero-next"><ChevronRight size={18} aria-hidden="true" /></button>
          <span className="hs-count" aria-hidden="true">{String(index + 1).padStart(2, '0')}  / {String(slides.length).padStart(2, '0')}</span>
        </div>
      </div>
      <div className="sr" aria-live={live ? 'polite' : 'off'} aria-atomic="true">{live ? `Diapositiva ${index + 1}/${slides.length}: ${s.title} ${s.accent}` : ''}</div>
    </section>
  );
}
