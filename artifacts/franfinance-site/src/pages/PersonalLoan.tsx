import { Link } from 'wouter';
import { ArrowRight, Check, Calculator, Info } from 'lucide-react';
import { img } from '@/data';
import { useMeta } from '@/lib/meta';
import { useReveal } from '@/components/Reveal';

export default function PersonalLoan() {
  useMeta('Prestito personale in euro — Globalpartnersky', 'Scopri le caratteristiche del prestito personale in euro e invia una richiesta dall’area clienti protetta.');
  useReveal();
  return (
    <>
      <section className="kl-hero" aria-labelledby="pl-t">
        <span className="kl-ring" aria-hidden="true" />
        <div className="container kl-hero-grid">
          <div className="kl-hero-copy reveal">
            <span className="eyebrow">Prestito personale</span>
            <h1 id="pl-t">Un importo. <span className="hl">Rate costanti.</span></h1>
            <p>Il prestito personale è un credito al consumo con importo, durata e rata mensile concordati in anticipo. L'utilizzo è libero e la data di fine rimborso è nota fin dall'inizio.</p>
            <div className="kl-actions">
              <Link href="/demande-credit?produit=credit-personnel" className="button button-red" data-testid="link-pl-apply">Invia una richiesta<ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-outline" data-testid="link-pl-sim"><Calculator size={17} aria-hidden="true" />Fai una simulazione</Link>
            </div>
          </div>
          <div className="kl-visual reveal d2">
            <span className="kl-blob y" aria-hidden="true" />
            <img src={img('credit-auto.jpg')} alt="Auto su una strada" />
          </div>
        </div>
        <svg className="kl-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V20c240 30 480 40 720 20S1200 0 1440 20v40z" fill="#f5fbfd" /></svg>
      </section>

      <section className="kl-sec">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Limiti della richiesta</span><h2>Cosa puoi richiedere tramite il servizio.</h2><p>Questi sono i limiti tecnici del modulo, non una promessa di concessione del credito.</p></div>
          <div className="kl-feat">
            {[
              { t: '100 – 200.000 €', d: 'Richiesta in euro interi.' },
              { t: '3 – 120 mesi', d: 'Durata del rimborso in mesi.' },
              { t: '14 giorni', d: 'Periodo legale di recesso dalla firma del contratto di credito al consumo.' },
              { t: '0 credenziali', d: 'Non chiediamo mai le tue credenziali bancarie.' },
            ].map((x) => <article key={x.t} data-rv><h3 style={{ fontSize: '1.6rem' }}>{x.t}</h3><p>{x.d}</p></article>)}
          </div>
        </div>
      </section>

      <section className="kl-sec" style={{ background: 'var(--tint)' }}>
        <div className="container kl-why">
          <div className="kl-why-img" data-rv><img src={img('travaux-interieur.jpg')} alt="Remontoitava koti" /></div>
          <div data-rv>
            <span className="kl-tag">Adatto quando</span>
            <h2>Sai di cosa hai bisogno e quanto costa.</h2>
            <ul>
              <li><Check aria-hidden="true" /><div><b>Un progetto senza un acquisto specifico</b><span>Una ristrutturazione in più fasi, un trasloco o gli studi.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Vuoi una rata prevedibile</b><span>Una rata mensile fissa facilita la pianificazione del budget.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Confronti il costo totale</b><span>Il TAEG è più indicativo della sola rata mensile.</span></div></li>
            </ul>
            <p className="fine"><Info size={14} aria-hidden="true" />Un credito finalizzato può offrire maggiore tutela se l'acquisto viene annullato. Leggi anche la <Link href="/solutions-credits/credit-personnel/" style={{ color: 'var(--red-d)', fontWeight: 700, marginLeft: 4 }}>guida al prestito personale</Link>.</p>
          </div>
        </div>
      </section>

      <section className="kl-sec">
        <div className="container">
          <div className="kl-cta" data-rv>
            <div><h2>Prepara la richiesta con calma.</h2><p>Per inviare la richiesta è necessario accedere. La bozza viene salvata nell'area clienti e il team risponde per iscritto.</p></div>
            <Link href="/demande-credit?produit=credit-personnel" className="button button-red" data-testid="link-pl-cta">Invia una richiesta<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
