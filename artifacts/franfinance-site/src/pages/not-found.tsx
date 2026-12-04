import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { useMeta } from '@/lib/meta';

export default function NotFound() {
  useMeta("Pagina non trovata — Globalpartnersky");
  return (
    <section className="section notfound" data-testid="page-not-found">
      <div className="container narrow">
        <span className="big404">404</span>
        <h1>Questa pagina non esiste.</h1>
        <p>Il link potrebbe essere incompleto. Puoi trovare le nostre guide nella home page.</p>
        <Link href="/" className="button button-red"><ArrowLeft size={16} aria-hidden="true" /> Torna alla home</Link>
      </div>
    </section>
  );
}
