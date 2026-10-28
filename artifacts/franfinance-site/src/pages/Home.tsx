import { Link } from 'wouter';
import { ArrowRight, ClipboardList, FolderLock, MessagesSquare, ChevronRight, RefreshCcw, Umbrella, BookOpen, Compass } from 'lucide-react';
import { credits, creditHref, groups, img } from '@/data';
import { HeroSlider } from '@/components/HeroSlider';

const faq = [
  { q: "Voiko tällä sivustolla hakea luottoa?", a: "Kyllä. Asiakassivultasi voit valmistella nelivaiheisen hakemuksen, ladata liitteet ja lähettää ne KL-FINANCE-tiimille käsiteltäväksi. Hakemuksen lähettäminen tai mahdollinen myönteinen arvio eivät ole luottotarjous tai sopimus." },
  { q: "Kuka näkee tietoni?", a: "Vain sinä kirjautuneena sekä hakemustasi käsittelevän tiimin valtuutetut jäsenet. Liitteesi tallennetaan yksityiselle alueelle, eikä niihin pääse julkisella linkillä. Pankkitunnuksia ei kysytä." },
  { q: "Mikä on todellinen vuosikorko (TAEG)?", a: "Todellinen vuosikorko sisältää korot ja pakolliset kulut. Se on lakisääteinen mittari kulutusluottojen vertailuun." },
  { q: "Kuinka paljon aikaa peruutukseen on?", a: "Kulutusluoton osalta 14 kalenteripäivää sopimuksen allekirjoittamisesta." },
  { q: "Tallentaako laskuri syöttämäni luvut?", a: "Ei. Laskenta suoritetaan selaimessasi; mitään ei lähetetä tai tallenneta. Vain asiakassivuillesi tallentamasi hakemus säilytetään." },
];

export default function Home() {
  return (
    <>
      <HeroSlider />

      <section className="section" id="solutions" aria-labelledby="sol-t">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow red">Ratkaisumme selitettynä</span><h2 id="sol-t">Opas jokaiseen projektiin.</h2></div>
            <p>Valitse tilanteesi: jokainen sivu käsittelee käyttötarkoituksia, tarkistuspisteitä ja konkreettisia neuvoja.</p>
          </div>
          {groups.map((g) => (
            <div key={g.id} className="sol-group">
              <h3 className="group-title">{g.title}</h3>
              <div className="sol-grid">
                {credits.filter((c) => c.group === g.id).map(({ slug, label, Icon, kicker }) => (
                  <Link key={slug} href={creditHref(slug)} className="sol-card" data-testid={`card-${slug}`}>
                    <span className="sol-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                    <span className="sol-kicker">{kicker}</span>
                    <strong>{label}</strong>
                    <span className="sol-more">Lue opas<ChevronRight size={15} aria-hidden="true" /></span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section navy" id="methode" aria-labelledby="m-t">
        <div className="container method">
          <div>
            <span className="eyebrow">Miten hakemus etenee</span>
            <h2 id="m-t">Selkeä hakemus, ihmisten seuraamana.</h2>
            <p>Valmistelet hakemuksesi omaan tahtiisi, KL-FINANCE-tiimi tarkistaa sen ja vastaa sinulle kirjallisesti palvelussasi. Jokainen vaihe näkyy hakemuksen historiassa.</p>
            <Link href="/demande-credit" className="button button-red">Aloita hakemus<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ol className="method-list">
            <li><ClipboardList size={26} aria-hidden="true" /><div><h3>1. Valmistelu</h3><p>Projekti, summa, kesto, budjetti: luonnos tallentuu ja on muokattavissa lähetykseen asti.</p></div></li>
            <li><FolderLock size={26} aria-hidden="true" /><div><h3>2. Liitteiden toimittaminen</h3><p>PDF-tiedostoina tai kuvina, yksityisessä tilassa, joka on vain sinun ja tiimin nähtävissä.</p></div></li>
            <li><MessagesSquare size={26} aria-hidden="true" /><div><h3>3. Tiimin arviointi ja vastaus</h3><p>Kysymykset, lisäasiakirjat, lausunnot: kaikki viestintä tapahtuu hakemuksen viestipalvelussa. Myönteinen lausunto ei ole luottosopimus.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="section tint" aria-labelledby="rub-t">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow red">Lainaa pidemmälle</span><h2 id="rub-t">Kaikki aiheemme.</h2></div><p>Luottojen yhdistäminen, vakuuttaminen, oppiminen, projektin organisointi: yksityiskohtaista sisältöä jokaiseen tilanteeseen.</p></div>
          <div className="rub-grid">
            {[
              { href: '/rachat-credit/', t: "Luottojen yhdistäminen", d: "Usean luoton yhdistäminen yhdeksi kuukausieräksi: ehdot, kustannukset ja rajoitukset.", I: RefreshCcw },
              { href: '/assurances/', t: 'Vakuutukset', d: "Lainaturva ja takaukset: ymmärrä ennen kuin allekirjoitat, kysy kysymyksiä.", I: Umbrella },
              { href: '/guides/', t: 'Oppaat', d: "Käytännön artikkeleita, sanasto ja usein kysyttyjä kysymyksiä luotoista.", I: BookOpen },
              { href: '/vos-projets/', t: "Projektisi", d: "Auto, remontti, opinnot, tapahtumat: valmistaudu jokaiseen projektiin askel askeleelta.", I: Compass },
            ].map(({ href, t, d, I }) => (
              <Link key={href} href={href} className="rub-card" data-testid={`card-rubrique-${href.replace(/\//g, '')}`}>
                <I size={28} strokeWidth={1.6} aria-hidden="true" /><strong>{t}</strong><span>{d}</span><span className="sol-more">Tutustu<ChevronRight size={15} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="reperes" aria-labelledby="r-t">
        <div className="container split">
          <img className="split-img" src={img('travaux-interieur.jpg')} alt="Valoisa remontoitava sisätila" />
          <div>
            <span className="eyebrow red">Tärkeimmät huomiot</span>
            <h2 id="r-t">Kolme asiaa, jotka on hyvä muistaa ennen allekirjoittamista.</h2>
            <dl className="reperes">
              <div><dt>01</dt><dd><b>Vertaa todellista vuosikorkoa</b>, älä nimelliskorkoa tai pelkkää kuukausierää.</dd></div>
              <div><dt>02</dt><dd><b>Laske elinkustannusvarasi</b> kaikkien kiinteiden kulujen jälkeen.</dd></div>
              <div><dt>03</dt><dd><b>Lue vakiomuotoiset eurooppalaiset kuluttajaluottotiedot</b> jotka luotonantajan on annettava.</dd></div>
            </dl>
            <Link href="/simulation" className="button button-red">Testaa hypoteesia<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="section tint" id="questions" aria-labelledby="q-t">
        <div className="container narrow">
          <span className="eyebrow red">Usein kysytyt kysymykset</span>
          <h2 id="q-t">Mitä meiltä usein kysytään.</h2>
          <div className="faq">
            {faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </section>
    </>
  );
}
