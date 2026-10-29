import { Link } from 'wouter';
import { ArrowRight, Check, ClipboardList, FileText, MessageSquareText, ShieldCheck } from 'lucide-react';
import { useMeta } from '@/lib/meta';
import { useReveal } from '@/components/Reveal';

const steps = [
  {
    number: '01',
    title: 'Tutustu vaihtoehtoihin',
    text: 'Lue rahoituksesta ja arvioi omaa tilannettasi. Mieti etukäteen, millainen kuukausierä sopii talouteesi.',
    icon: ClipboardList,
  },
  {
    number: '02',
    title: 'Valmistele hakemus',
    text: 'Siirry hakemukseen ja täytä pyydetyt tiedot huolellisesti. Tarkista erityisesti summa ja takaisinmaksuaika ennen jatkamista.',
    icon: FileText,
  },
  {
    number: '03',
    title: 'Tarkista ja lähetä',
    text: 'Lue antamasi tiedot vielä kerran. Hakemuksen lähettäminen välittää pyynnön käsiteltäväksi, mutta ei itsessään ole tarjous tai sopimus.',
    icon: Check,
  },
  {
    number: '04',
    title: 'Säilytä viitenumero',
    text: 'Lähetyksen jälkeen näytetään viitenumero. Säilytä se mahdollista myöhempää yhteydenottoa varten.',
    icon: MessageSquareText,
  },
];

export default function HowToApply() {
  useMeta(
    'Näin haet — Globalpartnersky',
    'Lue, miten lähetät rahoitusta koskevan yhteydenottopyynnön ilman käyttäjätiliä.',
  );
  useReveal();

  return (
    <>
      <section className="page-hero" aria-labelledby="apply-title">
        <div className="container">
          <span className="eyebrow">Näin haet</span>
          <h1 id="apply-title">Selkeä polku hakemuksen valmisteluun.</h1>
          <p>
            Etene omaan tahtiisi: tutustu tietoihin, kokoa tarvittavat tiedot ja tarkista
            hakemus ennen lähettämistä.
          </p>
          <p className="meta-line"><ShieldCheck size={16} aria-hidden="true" /> Hakemuksen lähettäminen ei takaa rahoituksen saamista.</p>
        </div>
      </section>

      <section className="section slim" aria-labelledby="steps-title">
        <div className="container">
          <div className="article-grid">
            <div className="prose">
              <section>
                <span className="eyebrow red">Vaihe vaiheelta</span>
                <h2 id="steps-title">Mitä hakemuksen aikana tapahtuu?</h2>
                <p>
                  Hakemus on tapa välittää rahoitusta koskeva pyyntö ja siihen liittyvät
                  tiedot. Käytettävissä olevat vaihtoehdot ja jatkotoimet selviävät
                  hakemuksen käsittelyn yhteydessä.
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
                <h2>Ennen kuin jatkat</h2>
                <p>
                  Vertaile kokonaiskustannusta ja arvioi, miten mahdollinen takaisinmaksu
                  sopii kuukausittaiseen budjettiisi. Älä lähetä tietoja, joita lomake ei
                  pyydä, äläkä koskaan jaa pankkitunnuksiasi hakemuksen yhteydessä.
                </p>
                <p>
                  Mahdollinen tarjous, sen ehdot ja päätös kerrotaan erikseen. Tutustu
                  niihin huolellisesti ennen kuin teet päätöksen.
                </p>
              </section>
            </div>

            <aside className="side-stack" aria-label="Hakemuksen lisätiedot">
              <div className="side-card navy-card" data-rv>
                <h3><ShieldCheck size={17} aria-hidden="true" /> Hyvä tietää</h3>
                <p>
                  Hakemus on pyyntö käsitellä asiaa. Se ei ole luottopäätös, tarjous
                  eikä allekirjoitettu sopimus.
                </p>
                <Link href="/demande-credit" className="side-link" data-testid="link-application-start">
                   Hae nyt <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="side-card" data-rv>
                <h3>Valmistaudu rauhassa</h3>
                <p>
                  Pidä omat tulosi, menosi ja muut sitoumuksesi mielessä, kun arvioit
                  itsellesi sopivaa kuukausisummaa.
                </p>
                <Link href="/simulation" className="side-link dark" data-testid="link-application-simulation">
                  Avaa laskuri <ArrowRight size={16} aria-hidden="true" />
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
              <h2>Haluatko tutustua palveluun ensin?</h2>
              <p>Lue, mitä sivusto tarjoaa ja miten se auttaa rahoitustietojen parissa.</p>
            </div>
            <Link href="/about" className="button button-red" data-testid="link-about-service">
              Tietoa palvelusta <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
