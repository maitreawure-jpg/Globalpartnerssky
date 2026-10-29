import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { useMeta } from '@/lib/meta';

export default function NotFound() {
  useMeta("Sivua ei löytynyt — Globalpartnersky");
  return (
    <section className="section notfound" data-testid="page-not-found">
      <div className="container narrow">
        <span className="big404">404</span>
        <h1>Tätä sivua ei ole olemassa.</h1>
        <p>Linkki voi olla puutteellinen. Löydät oppaamme etusivulta.</p>
        <Link href="/" className="button button-red"><ArrowLeft size={16} aria-hidden="true" /> Takaisin etusivulle</Link>
      </div>
    </section>
  );
}
