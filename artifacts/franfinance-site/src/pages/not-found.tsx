import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { useMeta } from '@/lib/meta';

export default function NotFound() {
  useMeta('Page introuvable — Globalpartnersky');
  return (
    <section className="section notfound" data-testid="page-not-found">
      <div className="container narrow">
        <span className="big404">404</span>
        <h1>Cette page n’existe pas.</h1>
        <p>Le lien est peut-être incomplet. Retrouvez nos guides depuis l’accueil.</p>
        <Link href="/" className="button button-red"><ArrowLeft size={16} aria-hidden="true" /> Retour à l’accueil</Link>
      </div>
    </section>
  );
}
