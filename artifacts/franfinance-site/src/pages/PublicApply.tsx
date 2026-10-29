import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { Link, useSearch } from 'wouter';
import { InquiryForm } from '@/components/InquiryForm';
import { useMeta } from '@/lib/meta';

export default function PublicApply() {
  const search = useSearch();
  const product = new URLSearchParams(search).get('produit');
  useMeta('Hae nyt — Globalpartnersky', 'Lähetä yhteydenottopyyntö rahoitustarpeestasi ilman käyttäjätiliä.');

  return (
    <>
      <section className="page-hero" aria-labelledby="apply-title">
        <div className="container">
          <span className="eyebrow">Hae nyt</span>
          <h1 id="apply-title">Kerro meille rahoitustarpeestasi.</h1>
          <p>
            Täytä yhteydenottopyyntö ilman käyttäjätiliä. Kerro viestissäsi hankkeen
            tarkoitus ja halutessasi arvioitu summa{product ? ` (${product})` : ''}.
            Älä lähetä pankkitunnuksia, salasanoja tai muita salaisia tietoja.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container two-col">
          <div>
            <InquiryForm
              kind="contact"
              defaultMessage={product ? `Rahoitustarve: ${product}\nArvioitu summa:\nHankkeen kuvaus:` : 'Rahoitustarve:\nArvioitu summa:\nHankkeen kuvaus:'}
            />
            <p className="fine" style={{ marginTop: 16 }}>
              <Mail size={14} aria-hidden="true" /> Pyyntö tallentuu tällä hetkellä Globalpartnerskyn sisäiseen jonoon.
              Sähköpostiin lähetys otetaan käyttöön, kun vastaanottajan osoite ja lähetyspalvelu on vahvistettu.
            </p>
          </div>
          <aside className="side-stack">
            <div className="side-card navy-card">
              <h3><ShieldCheck size={17} aria-hidden="true" /> Lähetä vain tarpeelliset tiedot</h3>
              <p>Älä lisää viestiin pankkitunnuksia, salasanoja tai korttitietoja. Yhteydenottopyyntö ei ole lainatarjous eikä sopimus.</p>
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
