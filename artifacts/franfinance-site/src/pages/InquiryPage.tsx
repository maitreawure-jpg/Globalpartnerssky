import { useLocation } from 'wouter';
import { Link } from 'wouter';
import { MessageSquareText, PhoneCall, Scale, MailX, ShieldCheck, Clock3, FileText } from 'lucide-react';
import type { InquiryInputKind } from '@workspace/api-client-react';
import { useGetContentPage } from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { InquiryForm } from '@/components/InquiryForm';
import { useMeta } from '@/lib/meta';

const CONF: Record<'contact' | 'callback' | 'complaint' | 'unsubscribe', { eyebrow: string; title: string; intro: string; Icon: typeof PhoneCall; points: string[] }> = {
  contact: {
    eyebrow: "Contatti", title: "Hai una domanda? Scrivici.", Icon: MessageSquareText,
    intro: "Invia una domanda generale o spiegaci quali informazioni sul credito stai cercando. Non includere credenziali bancarie o altri dati riservati.",
    points: ["Il messaggio viene salvato nell'area clienti", "Il team autorizzato risponde nella stessa conversazione", "Non inviare credenziali o dati bancari"],
  },
  callback: {
    eyebrow: "Richiedi una richiamata", title: "Richiedi di essere richiamato.", Icon: PhoneCall,
    intro: "Lascia il tuo numero e indica quando sei disponibile. Un membro del team potrebbe contattarti durante la gestione della richiesta.",
    points: ["La richiamata non è immediata né automatica", "Indica gli orari in cui sei disponibile", "La telefonata non costituisce una decisione sul credito"],
  },
  complaint: {
    eyebrow: "Reclami", title: "Segnala un problema o una controversia.", Icon: Scale,
    intro: "Descrivi la situazione in modo chiaro e includi il numero di riferimento della richiesta, se disponibile. Il team registrerà e seguirà il reclamo in una coda separata.",
    points: ["Il numero di riferimento viene assegnato al momento della registrazione", "Indica le date e il riferimento della richiesta", "Il team seguirà il caso fino alla conclusione"],
  },
  unsubscribe: {
    eyebrow: "Annulla l'iscrizione", title: "Smetti di ricevere messaggi.", Icon: MailX,
    intro: "Indica l'indirizzo e-mail interessato. La richiesta di disiscrizione verrà registrata e gestita dal team; non elimina eventuali richieste di credito in corso, che puoi gestire tramite l'assistenza clienti.",
    points: ["La richiesta viene registrata con un numero di riferimento", "Gestione manuale da parte del team", "Le tue richieste restano visibili"],
  },
};

export default function InquiryPage({ kind }: { kind: keyof typeof CONF }) {
  const [loc] = useLocation();
  const c = CONF[kind];
  useMeta(`${c.eyebrow} — Globalpartnersky`, c.intro);
  const path = loc.endsWith('/') ? loc : `${loc}/`;
  const page = useGetContentPage({ path }, { query: { enabled: path !== '/contact/', retry: false, queryKey: ['/api/content/page', { path }] } });
  const { Icon } = c;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><Icon size={15} aria-hidden="true" /> {c.eyebrow}</span>
          <h1>{c.title}</h1>
          <p>{c.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container two-col">
          <div>
            <Protected gateTitle="Accedi prima di inviare un messaggio" gateText="Accedi o crea un account. Il messaggio verrà salvato nell'area clienti, dove potrai continuare la conversazione con il team.">
              {(me) => <InquiryForm kind={kind as InquiryInputKind} profile={me} />}
            </Protected>
          </div>
          <aside className="side-stack">
            <div className="side-card">
              <h3>Cosa succede dopo</h3>
              <ul className="ticks">{c.points.map((p, i) => <li key={p}>{[<ShieldCheck key="a" size={17} />, <Clock3 key="b" size={17} />, <FileText key="c" size={17} />][i]}{p}</li>)}</ul>
            </div>
            <div className="side-card navy-card">
              <h3>Hai bisogno di informazioni sul credito?</h3>
              <p>Accedi affinché la richiesta e le comunicazioni successive vengano salvate in modo sicuro nel tuo account.</p>
              <Link href="/demande-credit" className="button button-red sm">Fai una richiesta</Link>
            </div>
            {page.data && page.data.sections.length > 0 && (
              <div className="side-card">
                {page.data.sections.slice(0, 3).map((s) => (
                  <div key={s.heading} className="side-sec"><h4>{s.heading}</h4><p>{s.text}</p></div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
