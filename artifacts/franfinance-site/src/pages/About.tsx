import { Link } from 'wouter';
import { ArrowRight, BookOpen, Calculator, FileText, Info } from 'lucide-react';
import { useMeta } from '@/lib/meta';
import { useReveal } from '@/components/Reveal';

export default function About() {
  useMeta(
    'Informazioni sul servizio — Globalpartnersky',
    'Scopri le informazioni finanziarie, il calcolatore e il modulo di contatto pubblico di Globalpartnersky.',
  );
  useReveal();

  return (
    <>
      <section className="page-hero" aria-labelledby="about-title">
        <div className="container">
          <span className="eyebrow">Il servizio</span>
          <h1 id="about-title">Informazioni su denaro, decisioni e finanze personali.</h1>
          <p>
            Globalpartnersky raccoglie informazioni generali sul credito e offre
            strumenti per valutare le opzioni e inviare una richiesta di contatto.
          </p>
        </div>
      </section>

      <section className="section slim" aria-labelledby="purpose-title">
        <div className="container">
          <div className="article-grid">
            <div className="prose">
              <section>
                <span className="eyebrow red">Scopo del servizio</span>
                <h2 id="purpose-title">Prima informarsi, poi scegliere.</h2>
                <p>
                  Le condizioni e i costi del credito possono variare.
                  Questo sito aiuta i visitatori a informarsi e a preparare
                  un'eventuale richiesta prima di prendere una decisione.
                </p>
                <p>
                  Sul sito puoi consultare informazioni generali sul credito, usare
                  il calcolatore per una stima indicativa e inviare una richiesta di contatto
                  accedendo all'area clienti. Il risultato del calcolatore non è un'offerta né una promessa di condizioni.
                </p>
              </section>

              <section>
                <h2>Una richiesta non è una decisione</h2>
                <p>
                  L'invio di una richiesta non significa che il credito verrà concesso
                  o che si concluderà un contratto. Potrebbero essere richieste ulteriori
                  informazioni oppure potrebbe essere presentata un'offerta separata.
                  Leggi tutte le eventuali condizioni e valutale rispetto alla tua situazione finanziaria.
                </p>
                <p>
                  I contenuti generali del sito non sostituiscono una consulenza finanziaria
                  o legale personalizzata. Prima di decidere, verifica sempre le informazioni
                  e i documenti che ti vengono presentati.
                </p>
              </section>

              <section>
                <h2>Agisci con attenzione in ogni fase</h2>
                <p>
                  Fornisci nella richiesta solo i dati richiesti e controllali prima
                  dell'invio. Non condividere con nessuno le credenziali bancarie o le password.
                  Se qualcosa nel servizio o in un messaggio non è chiaro, chiedi spiegazioni
                  prima di procedere.
                </p>
              </section>
            </div>

            <aside className="side-stack" aria-label="Strumenti del servizio">
              <div className="side-card navy-card" data-rv>
                <h3><Info size={17} aria-hidden="true" /> Il ruolo del sito</h3>
                <p>
                  Le guide e il calcolatore forniscono informazioni generali per prepararti.
                  L'esame della richiesta e le eventuali condizioni vengono comunicati separatamente.
                </p>
              </div>
              <div className="side-card" data-rv>
                <h3>Da dove iniziare?</h3>
                <div className="side-sec">
                  <h4><BookOpen size={16} aria-hidden="true" /> Consulta le guide</h4>
                  <p>Inizia dalle nozioni di base sul credito e dalla valutazione dei costi.</p>
                </div>
                <Link href="/personal-loan" className="side-link dark" data-testid="link-about-guide">
                  Prestito personale <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <div className="side-sec" style={{ marginTop: 18 }}>
                  <h4><Calculator size={16} aria-hidden="true" /> Stima i costi</h4>
                  <p>Il risultato del calcolatore è indicativo e non costituisce un'offerta.</p>
                </div>
                <Link href="/simulation" className="side-link dark" data-testid="link-about-calculator">
                  Apri il calcolatore <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section tint">
        <div className="container">
          <div className="split">
            <div data-rv>
              <span className="eyebrow red">Come procedere</span>
              <h2>Fai il prossimo passo solo quando sei pronto.</h2>
              <p className="lead">
                Puoi consultare in anticipo le fasi della richiesta e decidere in seguito
                se desideri iniziare a prepararla.
              </p>
              <div className="hero-actions">
                <Link href="/how-to-apply" className="button button-red" data-testid="link-about-how-to-apply">
                  Scopri le fasi della richiesta <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/demande-credit" className="button button-navy-line" data-testid="link-about-application">
                  Invia una richiesta <FileText size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <aside className="side-card" data-rv>
              <h3>Valuta la tua situazione</h3>
              <p>
                Confronta l'importo totale da rimborsare e valuta se le rate mensili
                sono compatibili con il tuo budget. Se una condizione non è chiara,
                chiedi ulteriori informazioni prima di impegnarti.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
