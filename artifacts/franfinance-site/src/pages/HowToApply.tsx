import { Link } from 'wouter';
import { ArrowRight, Check, ClipboardList, FileText, MessageSquareText, ShieldCheck } from 'lucide-react';
import { useMeta } from '@/lib/meta';
import { useReveal } from '@/components/Reveal';

const steps = [
  {
    number: '01',
    title: 'Esamina le opzioni',
    text: 'Informati sul credito e valuta la tua situazione. Rifletti in anticipo sull'importo della rata mensile compatibile con le tue finanze.',
    icon: ClipboardList,
  },
  {
    number: '02',
    title: 'Prepara la richiesta',
    text: 'Apri il modulo e inserisci con attenzione le informazioni richieste. Prima di procedere, controlla in particolare l'importo e la durata del rimborso.',
    icon: FileText,
  },
  {
    number: '03',
    title: 'Controlla e invia',
    text: 'Rileggi i dati inseriti. L'invio inoltra la richiesta per la valutazione, ma non costituisce di per sé un'offerta o un contratto.',
    icon: Check,
  },
  {
    number: '04',
    title: 'Ricevi la conferma',
    text: 'Dopo l'invio corretto visualizzerai una pagina di conferma. Alla richiesta non viene assegnato un numero di riferimento.',
    icon: MessageSquareText,
  },
];

export default function HowToApply() {
  useMeta(
    'Come fare richiesta — Globalpartnersky',
    'Scopri come accedere all’area clienti e inviare una richiesta di contatto relativa al credito.',
  );
  useReveal();

  return (
    <>
      <section className="page-hero" aria-labelledby="apply-title">
        <div className="container">
          <span className="eyebrow">Come fare richiesta</span>
          <h1 id="apply-title">Un percorso chiaro per preparare la richiesta.</h1>
          <p>
            Procedi con i tuoi tempi: informati, raccogli i dati necessari e controlla
            la richiesta prima di inviarla.
          </p>
          <p className="meta-line"><ShieldCheck size={16} aria-hidden="true" /> L'invio della richiesta non garantisce l'ottenimento del credito.</p>
        </div>
      </section>

      <section className="section slim" aria-labelledby="steps-title">
        <div className="container">
          <div className="article-grid">
            <div className="prose">
              <section>
                <span className="eyebrow red">Passo dopo passo</span>
                <h2 id="steps-title">Cosa succede durante la procedura?</h2>
                <p>
                  Il modulo consente di inviare una richiesta di credito e le relative
                  informazioni. Le opzioni disponibili e i passaggi successivi saranno
                  comunicati durante la valutazione.
                </p>
              </section>
              <ol className="method-list" style={{ color: 'var(--ink)', listStyle: 'none', padding: 0 }}>
                {steps.map(({ number, title, text, icon: Icon }) => (
                  <li
                    key={number}
                    data-rv
                    style={{
                      border: '1px solid var(--line)',
                      borderRadius: 18,
                      background: 'var(--card)',
                      alignItems: 'flex-start',
                    }}
                    data-testid={`step-application-${number}`}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'grid',
                        placeItems: 'center',
                        flex: 'none',
                        width: 44,
                        height: 44,
                        borderRadius: 14,
                        background: 'var(--tint)',
                        color: 'var(--navy)',
                        fontWeight: 800,
                        fontSize: '.8rem',
                      }}
                    >
                      {number}
                    </span>
                    <div>
                      <Icon size={19} aria-hidden="true" style={{ color: 'var(--red)', marginBottom: 8 }} />
                      <h3 style={{ color: 'var(--navy)' }}>{title}</h3>
                      <p style={{ color: 'var(--muted)', margin: 0 }}>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <section>
                <h2>Prima di procedere</h2>
                <p>
                  Confronta il costo totale e valuta se le rate sono compatibili con il
                  tuo budget mensile. Non inviare dati non richiesti dal modulo e non
                  condividere mai le credenziali bancarie nella richiesta.
                </p>
                <p>
                  Un'eventuale offerta, le relative condizioni e la decisione saranno
                  comunicate separatamente. Esaminale con attenzione prima di decidere.
                </p>
              </section>
            </div>

            <aside className="side-stack" aria-label="Informazioni aggiuntive sulla richiesta">
              <div className="side-card navy-card" data-rv>
                <h3><ShieldCheck size={17} aria-hidden="true" /> Da sapere</h3>
                <p>
                  La richiesta avvia una valutazione. Non è una decisione sul credito,
                  un'offerta né un contratto firmato.
                </p>
                <Link href="/demande-credit" className="side-link" data-testid="link-application-start">
                   Invia una richiesta <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="side-card" data-rv>
                <h3>Preparati senza fretta</h3>
                <p>
                  Quando valuti una rata mensile adatta a te, considera le tue entrate,
                  le spese e gli altri impegni.
                </p>
                <Link href="/simulation" className="side-link dark" data-testid="link-application-simulation">
                  Apri il calcolatore <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section tint">
        <div className="container">
          <div className="kl-cta" data-rv>
            <div>
              <h2>Vuoi prima conoscere il servizio?</h2>
              <p>Scopri cosa offre il sito e come può aiutarti a informarti sul credito.</p>
            </div>
            <Link href="/about" className="button button-red" data-testid="link-about-service">
              Informazioni sul servizio <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
