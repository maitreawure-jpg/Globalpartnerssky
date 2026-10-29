import { Link } from 'wouter';
import { ArrowRight, Check, Calculator, Info } from 'lucide-react';
import { img } from '@/data';
import { useMeta } from '@/lib/meta';
import { useReveal } from '@/components/Reveal';

export default function PersonalLoan() {
  useMeta('Henkilökohtainen laina euroina — KL-FINANCE', 'Kiinteä summa, kiinteä kesto, vapaa käyttötarkoitus. Ymmärrä henkilökohtainen laina ja valmistele hakemus.');
  useReveal();
  return (
    <>
      <section className="kl-hero" aria-labelledby="pl-t">
        <span className="kl-ring" aria-hidden="true" />
        <div className="container kl-hero-grid">
          <div className="kl-hero-copy reveal">
            <span className="eyebrow">Henkilökohtainen laina</span>
            <h1 id="pl-t">Yksi summa. <span className="hl">Tasaiset erät.</span></h1>
            <p>Henkilökohtainen laina on kulutusluotto, jossa summa, kesto ja kuukausierä sovitaan etukäteen. Käyttötarkoitus on vapaa, ja takaisinmaksun loppupäivä on tiedossa alusta asti.</p>
            <div className="kl-actions">
              <Link href="/demande-credit?produit=credit-personnel" className="button button-red" data-testid="link-pl-apply">Tee hakemus<ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-outline" data-testid="link-pl-sim"><Calculator size={17} aria-hidden="true" />Simuloi</Link>
            </div>
          </div>
          <div className="kl-visual reveal d2">
            <span className="kl-blob y" aria-hidden="true" />
            <img src={img('credit-auto.jpg')} alt="Auto maantiellä" />
          </div>
        </div>
        <svg className="kl-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V20c240 30 480 40 720 20S1200 0 1440 20v40z" fill="#f5fbfd" /></svg>
      </section>

      <section className="kl-sec">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Hakemuksen raamit</span><h2>Mitä palvelussa voi hakea.</h2><p>Nämä ovat hakemuslomakkeen tekniset rajat, eivät lupaus myöntää lainaa.</p></div>
          <div className="kl-feat">
            {[
              { t: '100 – 200 000 €', d: 'Haettava summa kokonaisina euroina.' },
              { t: '3 – 120 kk', d: 'Takaisinmaksuaika kuukausina.' },
              { t: '14 päivää', d: 'Lakisääteinen peruutusaika kulutusluottosopimuksen allekirjoituksesta.' },
              { t: '0 tunnusta', d: 'Emme koskaan pyydä pankkitunnuksiasi.' },
            ].map((x) => <article key={x.t} data-rv><h3 style={{ fontSize: '1.6rem' }}>{x.t}</h3><p>{x.d}</p></article>)}
          </div>
        </div>
      </section>

      <section className="kl-sec" style={{ background: 'var(--tint)' }}>
        <div className="container kl-why">
          <div className="kl-why-img" data-rv><img src={img('travaux-interieur.jpg')} alt="Remontoitava koti" /></div>
          <div data-rv>
            <span className="kl-tag">Sopii, kun</span>
            <h2>Tiedät mitä tarvitset ja paljonko.</h2>
            <ul>
              <li><Check aria-hidden="true" /><div><b>Projekti ilman yksittäistä ostosta</b><span>Remontti useassa osassa, muutto, opiskelu.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Haluat ennustettavan erän</b><span>Kiinteä kuukausierä helpottaa budjetointia.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Vertailet kokonaiskustannusta</b><span>Todellinen vuosikorko kertoo enemmän kuin kuukausierä.</span></div></li>
            </ul>
            <p className="fine"><Info size={14} aria-hidden="true" />Kohdennettu luotto voi suojata paremmin, jos kauppa peruuntuu. Lue myös <Link href="/solutions-credits/credit-personnel/" style={{ color: 'var(--red-d)', fontWeight: 700, marginLeft: 4 }}>projektilainaopas</Link>.</p>
          </div>
        </div>
      </section>

      <section className="kl-sec">
        <div className="container">
          <div className="kl-cta" data-rv>
            <div><h2>Valmistele hakemus rauhassa.</h2><p>Hakemus vaatii kirjautumisen. Luonnos tallentuu asiakastiliisi, ja tiimi vastaa kirjallisesti.</p></div>
            <Link href="/demande-credit?produit=credit-personnel" className="button button-red" data-testid="link-pl-cta">Tee hakemus<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
