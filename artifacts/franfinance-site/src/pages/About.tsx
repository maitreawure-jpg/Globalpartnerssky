import { Link } from 'wouter';
import { ArrowRight, BookOpen, Calculator, FileText, Info } from 'lucide-react';
import { useMeta } from '@/lib/meta';
import { useReveal } from '@/components/Reveal';

export default function About() {
  useMeta(
    'Tietoa palvelusta — Globalpartnersky',
    'Tutustu Globalpartnerskyn rahoitustietoihin, laskuriin ja julkiseen yhteydenottolomakkeeseen.',
  );
  useReveal();

  return (
    <>
      <section className="page-hero" aria-labelledby="about-title">
        <div className="container">
          <span className="eyebrow">Tietoa palvelusta</span>
          <h1 id="about-title">Tietoa euroista, päätöksistä ja omasta taloudesta.</h1>
          <p>
            Globalpartnersky kokoaa rahoitukseen liittyvää yleistä tietoa ja tarjoaa
            välineitä vaihtoehtojen arviointiin ja yhteydenottopyynnön lähettämiseen.
          </p>
        </div>
      </section>

      <section className="section slim" aria-labelledby="purpose-title">
        <div className="container">
          <div className="article-grid">
            <div className="prose">
              <section>
                <span className="eyebrow red">Palvelun tarkoitus</span>
                <h2 id="purpose-title">Ensin ymmärrys, sitten omat valinnat.</h2>
                <p>
                  Rahoitukseen liittyvät ehdot ja kustannukset voivat vaihdella.
                  Sivuston tarkoitus on auttaa kävijää tutustumaan aiheeseen ja
                  valmistautumaan mahdolliseen hakemukseen ennen päätöksentekoa.
                </p>
                <p>
                  Sivustolla voi tutustua yleisiin rahoitustietoihin, käyttää
                  laskuria suuntaa-antavaan arviointiin sekä lähettää yhteydenottopyynnön
                  kirjautumalla asiakastilille. Laskurin tulos ei ole tarjous eikä lupaus ehdoista.
                </p>
              </section>

              <section>
                <h2>Hakemus ei ole päätös</h2>
                <p>
                  Hakemuksen lähettäminen ei tarkoita, että rahoitus myönnetään tai
                  että sopimus syntyy. Hakemus voi johtaa lisätietojen pyytämiseen tai
                  erilliseen tarjoukseen. Mahdolliset ehdot kannattaa lukea kokonaan
                  ja arvioida suhteessa omaan talouteen.
                </p>
                <p>
                  Sivuston yleinen sisältö ei korvaa yksilöllistä talous- tai
                  oikeudellista neuvontaa. Tarkista aina juuri sinulle esitetyt tiedot
                  ja asiakirjat ennen päätöstä.
                </p>
              </section>

              <section>
                <h2>Huolellisuus kuuluu jokaiseen vaiheeseen</h2>
                <p>
                  Anna hakemuksessa vain pyydetyt tiedot ja tarkista ne ennen
                  lähettämistä. Älä luovuta pankkitunnuksia tai salasanoja kenellekään.
                  Jos jokin palvelussa tai viestissä jää epäselväksi, selvitä asia
                  ennen kuin toimit.
                </p>
              </section>
            </div>

            <aside className="side-stack" aria-label="Palvelun työkalut">
              <div className="side-card navy-card" data-rv>
                <h3><Info size={17} aria-hidden="true" /> Sivuston rooli</h3>
                <p>
                  Tietosivut ja laskuri tarjoavat yleistä apua valmistautumiseen.
                  Hakemuksen käsittely ja mahdolliset ehdot selviävät erikseen.
                </p>
              </div>
              <div className="side-card" data-rv>
                <h3>Mistä aloittaa?</h3>
                <div className="side-sec">
                  <h4><BookOpen size={16} aria-hidden="true" /> Tutustu oppaisiin</h4>
                  <p>Lue ensin rahoituksen perusteista ja kustannusten arvioinnista.</p>
                </div>
                <Link href="/personal-loan" className="side-link dark" data-testid="link-about-guide">
                  Henkilökohtainen laina <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <div className="side-sec" style={{ marginTop: 18 }}>
                  <h4><Calculator size={16} aria-hidden="true" /> Arvioi kustannuksia</h4>
                  <p>Laskurin tulos on suuntaa antava eikä muodosta tarjousta.</p>
                </div>
                <Link href="/simulation" className="side-link dark" data-testid="link-about-calculator">
                  Avaa laskuri <ArrowRight size={16} aria-hidden="true" />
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
              <span className="eyebrow red">Miten jatkaa</span>
              <h2>Ota seuraava askel vasta, kun olet valmis.</h2>
              <p className="lead">
                Voit tutustua hakemuksen vaiheisiin etukäteen ja päättää sen jälkeen,
                haluatko aloittaa valmistelun.
              </p>
              <div className="hero-actions">
                <Link href="/how-to-apply" className="button button-red" data-testid="link-about-how-to-apply">
                  Katso hakemuksen vaiheet <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/demande-credit" className="button button-navy-line" data-testid="link-about-application">
                  Hae nyt <FileText size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <aside className="side-card" data-rv>
              <h3>Muista arvioida omaa tilannettasi</h3>
              <p>
                Vertaile takaisinmaksettavaa kokonaissummaa ja kuukausierän sopivuutta
                budjettiisi. Jos jokin ehto ei ole selvä, pyydä lisätietoa ennen
                sitoutumista.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
