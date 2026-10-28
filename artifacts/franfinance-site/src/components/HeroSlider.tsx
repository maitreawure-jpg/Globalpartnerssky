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
  { image: 'projet-personnel.jpg', alt: "Pariskunta valmistelee projektiaan kotona", kicker: "Projektilaina", title: "Projektisi ansaitsee", accent: "selkeän suunnitelman.", text: "Valmistele luottohakemuksesi omaan tahtiisi, lataa liitteet ja seuraa KL-FINANCE-tiimin tekemää arviointia suojatusta tilasta.", cta: { href: '/demande-credit', label: "Valmistele hakemukseni" }, tone: '#ff5a6e' },
  { image: 'travaux-interieur.jpg', alt: "Valoisa huone remontin aikana", kicker: "Remonttilaina", title: "Remontoi kotona,", accent: "projekti kerrallaan.", text: "Keittiö, kylpyhuone, laajennus: määritä summa tarjousten perusteella ja ymmärrä jokainen vaihtoehto ennen sitoutumista.", cta: { href: '/solutions-credits/pret-travaux/', label: "Lue remonttiopas" }, tone: '#ffb547' },
  { image: 'transition-energetique.jpg', alt: "Aurinkopaneeleilla varustettu talo kirkkaan taivaan alla", kicker: "Energiatehokas remontti", title: "Kuluta vähemmän,", accent: "rahoita paremmin.", text: "Eristys, lämpöpumppu, aurinkoenergia: oikeat keinot rahoituksen, julkisten tukien ja pätevien ammattilaisten yhteensovittamiseen.", cta: { href: '/solutions-credits/pret-eco/', label: "Tutustu Ekologiseen lainaan" }, tone: '#5ee0a8' },
  { image: 'credit-auto.jpg', alt: "Nykyaikainen auto maantiellä", kicker: "Autolaina", title: "Oikea auto,", accent: "oikea rahoitus.", text: "Kohdennettu luotto, henkilökohtainen laina tai leasing: vertaile vaihtoehtoja niiden kokonaiskustannusten, ei vain kuukausierän perusteella.", cta: { href: '/solutions-credits/credit-auto/', label: "Vertaile vaihtoehtoja" }, tone: '#6ec8ff' },
  { image: 'credit-moto.jpg', alt: "Moottoripyörä ja kypärä maantiellä", kicker: "Moottoripyörälaina", title: "Kaksipyöräinen,", accent: "budjetti hallinnassa.", text: "Moottoripyörä, skootteri, turvavarusteet: lyhyt laina-aika ja ennakoiva vakuutus pitävät projektisi oikealla tiellä.", cta: { href: '/solutions-credits/credit-moto/', label: "Lue moottoripyöräopas" }, tone: '#ff8a4c' },
  { image: 'equipement-tech.jpg', alt: "Nykyaikaiset elektroniikkalaitteet ja kodinkoneet", kicker: "Laitteet ja hi-tech", title: "Vaihda laite", accent: "ylihintaa maksamatta.", text: "Ennen kuin rahoitat pientä summaa, arvioi lainan kokonaiskustannukset ja vertaa niitä laitteen hintaan.", cta: { href: '/simulation', label: "Arvioi kuukausierä" }, tone: '#c49bff' },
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
      aria-label="Valmistele projektisi KL-FINANCE-palvelulla"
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
                    <Link href="/simulation" className="button button-ghost" data-testid={`link-hero-sim-${i}`}>Simuloi<Calculator size={17} aria-hidden="true" /></Link>
                  ) : (
                    <Link href="/demande-credit" className="button button-ghost" data-testid={`link-hero-apply-${i}`}>Valmistele hakemukseni</Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="container hs-bar">
        <p className="hs-note">Käsitelty hakemus ei ole rahoitustarjous eikä lainasopimus. Pankkitunnuksia ei kysytä.</p>
        <div className="hs-controls">
          <button type="button" className="hs-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Keskeytä selaus" : "Käynnistä selaus"} data-testid="button-hero-play">
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
          <button type="button" className="hs-btn" onClick={() => go(index - 1)} aria-label="Edellinen dia" data-testid="button-hero-prev"><ChevronLeft size={18} aria-hidden="true" /></button>
          <div className="hs-dots">
            {slides.map((sl, i) => (
              <button
                key={sl.image}
                type="button"
                className={`hs-dot${i === index ? ' is-active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Näytä dia ${i + 1}: ${sl.kicker}`}
                aria-current={i === index ? 'true' : undefined}
                data-testid={`button-hero-dot-${i}`}
              >
                <span className={running && i === index ? 'run' : ''} style={{ animationDuration: `${DELAY}ms` }} key={`${index}-${running}`} />
              </button>
            ))}
          </div>
          <button type="button" className="hs-btn" onClick={() => go(index + 1)} aria-label="Seuraava dia" data-testid="button-hero-next"><ChevronRight size={18} aria-hidden="true" /></button>
          <span className="hs-count" aria-hidden="true">{String(index + 1).padStart(2, '0')}  / {String(slides.length).padStart(2, '0')}</span>
        </div>
      </div>
      <div className="sr" aria-live={live ? 'polite' : 'off'} aria-atomic="true">{live ? `Dia ${index + 1}/${slides.length}: ${s.title} ${s.accent}` : ''}</div>
    </section>
  );
}
