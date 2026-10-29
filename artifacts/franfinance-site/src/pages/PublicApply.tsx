import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link, useSearch } from 'wouter';
import { LoanRequestForm } from '@/components/LoanRequestForm';
import { useMeta } from '@/lib/meta';

export default function PublicApply() {
  const search = useSearch();
  const product = new URLSearchParams(search).get('produit');
  useMeta('Hae nyt — Globalpartnersky', 'Lähetä lainapyyntösi Globalpartnerskylle ilman käyttäjätiliä.');

  return (
    <>
      <section className="page-hero loan-page-hero" aria-labelledby="apply-title">
        <div className="container">
          <span className="eyebrow">Hae nyt</span>
          <h1 id="apply-title">Lähetä lainahakemuksesi.</h1>
          <p>
            Täytä hakemus ilman käyttäjätiliä. Valitse lainatyyppi ja kerro taloudellisesta tilanteestasi
            {product ? ` (${product})` : ''}.
            Älä lähetä pankkitunnuksia, salasanoja tai muita salaisia tietoja.
          </p>
        </div>
      </section>
      <section className="section loan-application-section">
        <div className="container two-col">
          <div className="loan-form-column">
            <LoanRequestForm />
          </div>
          <aside className="side-stack loan-aside" aria-label="Hakemukseen liittyvät tiedot">
            <div className="side-card navy-card">
              <h3><ShieldCheck size={17} aria-hidden="true" /> Tietojesi käsittely</h3>
              <p>Hakemus lähetetään Globalpartnerskyn yhteydenottosähköpostiin. Älä ilmoita henkilötunnusta, pankkitunnuksia tai korttitietoja.</p>
            </div>
            <div className="side-card">
              <h3>Haluatko ensin lukea ohjeet?</h3>
              <p>Näin hakemus etenee ja mitä tietoja kannattaa valmistella.</p>
              <Link href="/how-to-apply" className="side-link dark">Näin haet<ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
