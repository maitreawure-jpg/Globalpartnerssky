import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ShieldCheck, Lock, Calculator, FileText, MessagesSquare, UserCheck, Check, IdCard, Wallet, Home as HomeIcon, Eye, Scale, ChevronRight, Upload, Files, CircleCheck } from 'lucide-react';
import { credits, creditHref, img } from '@/data';
import { computeLoan } from '@/pages/Simulation';
import { eur } from '@/lib/format';
import { useReveal } from '@/components/Reveal';

const faq = [
  { q: "Posso inviare una richiesta di credito tramite questo sito?", a: "Sì. Accedi o crea un account prima di inviare una richiesta di credito o di contatto. La richiesta non è un'offerta né un contratto di credito." },
  { q: "Chi può vedere i miei dati?", a: "Le richieste e i messaggi vengono salvati nell'area clienti e sono visibili al richiedente e al team autorizzato. Non inviare credenziali bancarie, password o dati identificativi personali." },
  { q: "Che cos'è il TAEG?", a: "Il TAEG comprende gli interessi e i costi obbligatori. È l'indicatore previsto dalla legge per confrontare i crediti al consumo in Europa." },
  { q: "Quanto tempo ho per recedere?", a: "Per il credito al consumo, 14 giorni di calendario dalla firma del contratto." },
  { q: "Il calcolatore salva i dati inseriti?", a: "No. Il calcolo avviene nel tuo browser e i valori non vengono inviati." },
  { q: "Mi verrà garantita l'approvazione?", a: "No. Non garantiamo in anticipo l'approvazione, il tasso o i tempi. Una richiesta di contatto non è una decisione sul credito." },
];

const strip = ['Importi in euro', 'Area clienti sicura', 'Non servono credenziali bancarie', 'Controlla le condizioni prima di decidere', 'Non inviare dati riservati', 'Il calcolatore non salva i dati'];

export default function Home() {
  useReveal();
  const [amount, setAmount] = useState(8000);
  const [months, setMonths] = useState(48);
  const est = useMemo(() => computeLoan(amount, months, 5.9), [amount, months]);
  const featured = ['credit-personnel', 'pret-travaux', 'credit-auto', 'pret-eco', 'credit-electromenager-hi-tech'].map((s) => credits.find((c) => c.slug === s)!).filter(Boolean);

  return (
    <>
      <section className="kl-hero" aria-labelledby="hero-t">
        <span className="kl-ring" aria-hidden="true" />
        <div className="container kl-hero-grid">
          <div className="kl-hero-copy reveal">
            <span className="eyebrow">Prestiti personali in euro</span>
            <h1 id="hero-t">Credito chiaro. <span className="hl">Persone vere</span> <span className="cy">al tuo fianco.</span></h1>
            <p>Esamina le opzioni e stima la rata mensile. Accedi prima di inviare una richiesta di credito o di contatto.</p>
            <div className="kl-actions">
              <Link href="/demande-credit" className="button button-red" data-testid="link-hero-apply">Fai una richiesta<ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-outline" data-testid="link-hero-sim"><Calculator size={17} aria-hidden="true" />Calcola la rata</Link>
            </div>
            <ul className="kl-trust">
              <li><Lock size={15} aria-hidden="true" />Area clienti protetta</li>
              <li><ShieldCheck size={15} aria-hidden="true" />Non servono credenziali bancarie</li>
              <li><UserCheck size={15} aria-hidden="true" />Nessuna promessa automatica</li>
            </ul>
          </div>
          <div className="kl-visual reveal d2" aria-hidden="false">
            <span className="kl-blob y" aria-hidden="true" />
            <span className="kl-blob c" aria-hidden="true" />
            <img src={img('projet-personnel.jpg')} alt="Una coppia pianifica un progetto a casa" />
            <div className="kl-float" data-testid="text-hero-example">
              <small>Esempio di calcolo</small>
              <strong>{eur.format(computeLoan(8000, 48, 5.9).monthly)}</strong>
              <span>8.000 € / 48 mesi, tasso indicativo del 5,9%</span>
            </div>
          </div>
        </div>
        <svg className="kl-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V20c240 30 480 40 720 20S1200 0 1440 20v40z" fill="#FEE440" /></svg>
      </section>

      <div className="kl-strip" aria-hidden="true">
        <div className="kl-strip-track">{[...strip, ...strip].map((s, i) => <span key={i}><i />{s}</span>)}</div>
      </div>

      <section className="kl-sec" aria-labelledby="f-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Perché Globalpartnersky</span><h2 id="f-t">Informazioni sul credito per fare scelte consapevoli.</h2><p>Informati con calma prima di inviare una richiesta di contatto.</p></div>
          <div className="kl-feat">
            {[
              { I: Eye, t: 'Calcolo trasparente', d: 'La rata mensile, il costo totale e gli interessi sono visibili prima di inserire dati personali.' },
              { I: Lock, t: 'Accesso semplice', d: 'Puoi inviare una richiesta di contatto senza accedere o creare un account.' },
              { I: MessagesSquare, t: 'Contatti chiari', d: 'Descrivi il tuo progetto nel messaggio e chiedi ulteriori informazioni.' },
              { I: Scale, t: 'Valuta prima di decidere', d: 'Considera i costi e la tua capacità di rimborso. Non garantiamo un risultato in anticipo.' },
            ].map(({ I, t, d }) => (
              <article key={t} data-rv><span className="kl-ico"><I size={26} aria-hidden="true" /></span><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="kl-sec kl-dark" aria-labelledby="l-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Soluzioni di credito</span><h2 id="l-t">Un progetto, la forma di credito più adatta.</h2><p>Ogni guida illustra gli utilizzi, gli aspetti da verificare e alcuni consigli pratici.</p></div>
          <div className="kl-loans">
            <Link href="/personal-loan/" className="kl-loan wide" data-rv data-testid="card-personal-loan">
              <img src={img('projet-personnel.jpg')} alt="" />
              <small>Il punto di partenza più richiesto</small><strong>Prestito personale: importo e durata fissi, utilizzo libero.</strong>
              <span className="go">Scopri il prestito<ArrowRight size={15} aria-hidden="true" /></span>
            </Link>
            {featured.map((c) => (
              <Link key={c.slug} href={creditHref(c.slug)} className="kl-loan" data-rv data-testid={`card-${c.slug}`}>
                <img src={img(c.image)} alt="" />
                <small>{c.kicker}</small><strong>{c.label}</strong>
                <span className="go">Leggi la guida<ChevronRight size={15} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
          <div className="kl-chips">
            {credits.filter((c) => !featured.includes(c)).map((c) => <Link key={c.slug} href={creditHref(c.slug)} data-testid={`chip-${c.slug}`}>{c.label}</Link>)}
          </div>
        </div>
      </section>

      <section className="kl-sec" aria-labelledby="s-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Come funziona</span><h2 id="s-t">Quattro passaggi, senza sorprese.</h2></div>
          <ol className="kl-steps" style={{ padding: 0 }}>
            {[
              { t: 'Fai una simulazione', d: 'Prova diversi importi e durate nel calcolatore. I dati non vengono salvati.' },
              { t: 'Invia la richiesta', d: 'Accedi e compila il modulo di contatto o di richiesta.' },
              { t: 'Il team la esamina', d: 'La richiesta viene salvata in una coda protetta nell’area clienti.' },
              { t: 'Concorda i passaggi successivi', d: 'Eventuali condizioni e ulteriori passaggi saranno concordati separatamente.' },
            ].map((s, i) => <li key={s.t} data-rv><span className="n">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>)}
          </ol>
          <div className="kl-center"><Link href="/demande-credit" className="button button-red" data-testid="link-steps-apply">Fai una richiesta<ArrowRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="kl-sec public-intake-promo" aria-labelledby="public-intake-title">
        <div className="container public-intake-promo-grid">
          <div className="public-intake-art" aria-hidden="true">
            <div className="intake-art-orbit orbit-one" />
            <div className="intake-art-orbit orbit-two" />
            <div className="intake-art-card intake-art-card-front">
              <span className="intake-art-icon"><Files size={27} /></span>
              <span className="intake-art-line line-long" />
              <span className="intake-art-line" />
              <span className="intake-art-file"><FileText size={17} /> Documento PDF</span>
            </div>
            <span className="intake-art-badge"><Upload size={18} /></span>
          </div>
          <div className="public-intake-promo-copy">
            <span className="kl-tag">Invio di documenti</span>
            <h2 id="public-intake-title">Invia in modo sicuro i tuoi documenti</h2>
            
            <Link href="/laheta-tietoja" className="button button-red" data-testid="link-public-intake">
              Invia documenti<ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="kl-sec" style={{ paddingTop: 0 }} aria-labelledby="c-t">
        <div className="container">
          <div className="kl-calc" data-rv>
            <div className="kl-calc-in">
              <span className="kl-tag">Calcolatore rapido</span>
              <h2 id="c-t">A quanto potrebbe ammontare la rata mensile?</h2>
              <div className="kl-range">
                <label htmlFor="r-amt">Importo <output>{eur.format(amount)}</output></label>
                <input id="r-amt" type="range" min={500} max={50000} step={500} value={amount} onChange={(e) => setAmount(Number(e.target.value))} data-testid="input-range-amount" />
              </div>
              <div className="kl-range">
                <label htmlFor="r-m">Durata <output>{months} mesi</output></label>
                <input id="r-m" type="range" min={6} max={120} step={6} value={months} onChange={(e) => setMonths(Number(e.target.value))} data-testid="input-range-months" />
              </div>
            </div>
            <div className="kl-calc-out" aria-live="polite">
              <span>Rata mensile stimata</span>
              <span className="big" data-testid="text-calc-monthly">{eur.format(est.monthly)}</span>
              <dl>
                <div><dt>Costo totale</dt><dd>{eur.format(est.total)}</dd></div>
                <div><dt>Interessi totali</dt><dd>{eur.format(est.interest)}</dd></div>
              </dl>
              <p className="fine">Tasso indicativo del 5,9%. Stima a scopo informativo, non è un'offerta.</p>
              <Link href="/simulation" className="button button-red" data-testid="link-calc-full">Calcolatore dettagliato<ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="kl-sec" style={{ background: 'var(--tint)' }} aria-labelledby="w-t">
        <div className="container kl-why">
          <div className="kl-why-img" data-rv><img src={img('travaux-interieur.jpg')} alt="Interno luminoso in ristrutturazione" /></div>
          <div data-rv>
            <span className="kl-tag">Prima di firmare</span>
            <h2 id="w-t">Tre aspetti da controllare sempre.</h2>
            <ul>
              <li><Check aria-hidden="true" /><div><b>Confronta il TAEG</b><span>Non il tasso nominale o la sola rata mensile.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Calcola quanto ti resta</b><span>Considera le spese di vita dopo aver sottratto tutti i costi fissi.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Leggi le informazioni standard</b><span>Le informazioni europee sul credito al consumo che il finanziatore deve fornire.</span></div></li>
            </ul>
            <Link href="/guides/" className="button button-red" data-testid="link-guides">Leggi le guide<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="kl-sec kl-dark" aria-labelledby="d-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Preparati</span><h2 id="d-t">Cosa indicare nel messaggio.</h2><p>Descrivi il progetto e il modo in cui preferisci essere contattato. Non inviare dati sensibili.</p></div>
          <div className="kl-docs">
            {[
              { I: IdCard, t: 'Recapiti', d: 'Il tuo nome e indirizzo e-mail, necessari per gestire il messaggio.' },
              { I: Wallet, t: 'Descrizione del progetto', d: 'Spiega brevemente per cosa stai valutando il credito.' },
              { I: HomeIcon, t: 'Importo stimato', d: 'Se vuoi, indica un importo approssimativo in euro. Non inviare credenziali bancarie.' },
            ].map(({ I, t, d }) => <div key={t} data-rv><I size={28} aria-hidden="true" /><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="kl-sec" aria-labelledby="q-t">
        <div className="container kl-faq">
          <div data-rv><span className="kl-tag">Domande frequenti</span><h2 id="q-t">Risposte chiare alle tue domande.</h2><p style={{ color: 'var(--muted)' }}>Non trovi la risposta? <Link href="/contactez-nous/" style={{ color: 'var(--red-d)', fontWeight: 700 }}>Contattaci</Link>.</p></div>
          <div className="faq" data-rv>{faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </div>
      </section>

      <section className="kl-sec" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="kl-cta" data-rv>
            <div><h2>Pronto a inviare una richiesta?</h2><p>Accedi o crea un account. Una richiesta di contatto non ti vincola a un contratto di credito.</p></div>
            <Link href="/demande-credit" className="button button-red" data-testid="link-cta-apply"><FileText size={17} aria-hidden="true" />Fai una richiesta</Link>
          </div>
        </div>
      </section>
    </>
  );
}
