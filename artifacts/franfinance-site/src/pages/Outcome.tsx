import { Link, useSearch } from 'wouter';
import { ArrowRight, Check, Info, Compass } from 'lucide-react';
import { useMeta } from '@/lib/meta';
import { useMe } from '@/components/Guards';
import { Brand } from '@/components/Layout';

export function ThankYou() {
  useMeta('Grazie — Globalpartnersky');
  const search = useSearch();
  const isLoan = new URLSearchParams(search).get('type') === 'loan';
  const isFiles = new URLSearchParams(search).get('type') === 'files';
  return (
    <section className="thank-you-page" data-testid="page-thank-you">
      <div className="thank-you-card">
        <Brand />
        <span className="thank-you-kicker"><Check size={15} aria-hidden="true" /> Richiesta ricevuta</span>
        <h1>{isFiles ? 'Grazie, abbiamo ricevuto i tuoi dati.' : isLoan ? 'La tua richiesta è stata inviata.' : 'Il tuo messaggio è stato inviato.'}</h1>
        <p>{isFiles ? 'I dati e gli allegati sono stati inoltrati a Globalpartnersky per essere esaminati.' : 'Grazie per averci contattato. Il modulo è stato inoltrato a Globalpartnersky per essere esaminato.'}</p>
        {isLoan && <p className="thank-you-note">L'invio della richiesta non costituisce un'offerta di credito né ne garantisce la concessione.</p>}
        <Link href="/" className="thank-you-home" data-testid="link-ty-home">Torna alla home<ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export function Rejected() {
  useMeta('Informazioni sulle decisioni — Globalpartnersky');
  const { isSignedIn } = useMe();
  return (
    <section className="kl-out">
      <div className="container">
        <div className="kl-out-card reveal" data-testid="page-rejected">
          <span className="kl-out-badge y"><Compass size={34} aria-hidden="true" /></span>
          <h1>Se la tua richiesta ha ricevuto una risposta negativa.</h1>
          <p>Questa è una pagina informativa generale, non una decisione né una risposta a una specifica richiesta di contatto.</p>
          <ul className="kl-out-list">
            <li><Check size={18} aria-hidden="true" />Leggi la motivazione nella conversazione relativa alla richiesta e chiedi ulteriori chiarimenti, se necessario.</li>
            <li><Check size={18} aria-hidden="true" />Rivedi il budget: un importo inferiore o una durata più breve potrebbero essere più sostenibili.</li>
            <li><Check size={18} aria-hidden="true" />In caso di difficoltà di pagamento ricorrenti, può essere utile rivolgersi a un servizio gratuito di consulenza finanziaria e debitoria.</li>
            <li><Info size={18} aria-hidden="true" />Puoi presentare un reclamo se ritieni che la richiesta sia stata gestita in modo errato.</li>
          </ul>
          <div className="gate-actions" style={{ justifyContent: 'flex-start' }}>
            <Link href={isSignedIn ? '/espace-client' : '/sign-in'} className="button button-red" data-testid="link-rj-space">{isSignedIn ? 'Apri la mia area clienti' : 'Accedi'}<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/simulation" className="button button-navy-line" data-testid="link-rj-sim">Ripeti la simulazione</Link>
            <Link href="/reclamations/" className="button button-navy-line" data-testid="link-rj-complaint">Reclamo</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
