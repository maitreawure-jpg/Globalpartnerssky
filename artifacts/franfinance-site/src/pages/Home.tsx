import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ShieldCheck, Lock, Calculator, FileText, MessagesSquare, UserCheck, Check, IdCard, Wallet, Home as HomeIcon, Eye, Scale, ChevronRight } from 'lucide-react';
import { credits, creditHref, img } from '@/data';
import { computeLoan } from '@/pages/Simulation';
import { eur } from '@/lib/format';
import { useReveal } from '@/components/Reveal';

const faq = [
  { q: "Voiko tällä sivustolla hakea luottoa?", a: "Kyllä. Asiakastilissäsi voit valmistella nelivaiheisen hakemuksen, ladata liitteet ja lähettää ne KL-FINANCE-tiimille käsiteltäväksi. Hakemuksen lähettäminen tai myönteinen arvio eivät ole luottotarjous tai sopimus." },
  { q: "Kuka näkee tietoni?", a: "Vain sinä kirjautuneena sekä hakemustasi käsittelevät valtuutetut tiimin jäsenet. Liitteet tallennetaan yksityiselle alueelle ilman julkisia linkkejä. Pankkitunnuksia ei kysytä koskaan." },
  { q: "Mikä on todellinen vuosikorko?", a: "Todellinen vuosikorko sisältää korot ja pakolliset kulut. Se on lakisääteinen mittari kulutusluottojen vertailuun eurooppalaisilla markkinoilla." },
  { q: "Kuinka paljon aikaa peruutukseen on?", a: "Kulutusluotossa 14 kalenteripäivää sopimuksen allekirjoittamisesta." },
  { q: "Tallentaako laskuri syöttämäni luvut?", a: "Ei. Laskenta tapahtuu selaimessasi, eikä mitään lähetetä. Vain asiakastilissä tallentamasi hakemus säilytetään." },
  { q: "Luvataanko minulle hyväksyntää?", a: "Ei. Emme lupaa hyväksyntää, korkoa tai aikataulua etukäteen. Jokainen hakemus arvioidaan yksilöllisesti, ja vastaus annetaan kirjallisesti asiakastilissäsi." },
];

const strip = ['Summat euroina', 'Ihminen lukee jokaisen hakemuksen', 'Ei pankkitunnuksia', 'Peruutusoikeus 14 päivää', 'Liitteet yksityisessä tilassa', 'Laskuri ei tallenna mitään'];

export default function Home() {
  useReveal();
  const [amount, setAmount] = useState(8000);
  const [months, setMonths] = useState(48);
  const est = useMemo(() => computeLoan(amount, months, 5.9), [amount, months]);
  const featured = ['credit-personnel', 'pret-travaux', 'credit-auto', 'pret-eco', 'credit-electromenager-hi-tech'].map((s) => credits.find((c) => c.slug === s)!).filter(Boolean);

  return (
    <>
      <section className="kl-hero" aria-labelledby="hero-t">
        <span className="kl-ring" aria-hidden="true" />
        <div className="container kl-hero-grid">
          <div className="kl-hero-copy reveal">
            <span className="eyebrow">Henkilökohtainen laina euroina</span>
            <h1 id="hero-t">Selkeä laina. <span className="hl">Oikeat ihmiset</span> <span className="cy">mukana.</span></h1>
            <p>Ymmärrä vaihtoehdot, simuloi kuukausierä ja valmistele suojattu hakemus, jonka KL-FINANCE-tiimi lukee ja johon se vastaa kirjallisesti.</p>
            <div className="kl-actions">
              <Link href="/demande-credit" className="button button-red" data-testid="link-hero-apply">Tee hakemus<ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-outline" data-testid="link-hero-sim"><Calculator size={17} aria-hidden="true" />Laske kuukausierä</Link>
            </div>
            <ul className="kl-trust">
              <li><Lock size={15} aria-hidden="true" />Suojattu asiakastila</li>
              <li><ShieldCheck size={15} aria-hidden="true" />Ei pankkitunnuksia</li>
              <li><UserCheck size={15} aria-hidden="true" />Ei automaattisia lupauksia</li>
            </ul>
          </div>
          <div className="kl-visual reveal d2" aria-hidden="false">
            <span className="kl-blob y" aria-hidden="true" />
            <span className="kl-blob c" aria-hidden="true" />
            <img src={img('projet-personnel.jpg')} alt="Pariskunta suunnittelee projektiaan kotona" />
            <div className="kl-float" data-testid="text-hero-example">
              <small>Esimerkkilaskelma</small>
              <strong>{eur.format(computeLoan(8000, 48, 5.9).monthly)}</strong>
              <span>8 000 € / 48 kk, havainnollistava korko 5,9 %</span>
            </div>
          </div>
        </div>
        <svg className="kl-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V20c240 30 480 40 720 20S1200 0 1440 20v40z" fill="#FEE440" /></svg>
      </section>

      <div className="kl-strip" aria-hidden="true">
        <div className="kl-strip-track">{[...strip, ...strip].map((s, i) => <span key={i}><i />{s}</span>)}</div>
      </div>

      <section className="kl-sec" aria-labelledby="f-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Miksi KL-FINANCE</span><h2 id="f-t">Rahoitus, jonka voit lukea alusta loppuun.</h2><p>Ei pientä präntättyä, ei kiirettä. Näet jokaisen vaiheen ja jokaisen viestin.</p></div>
          <div className="kl-feat">
            {[
              { I: Eye, t: 'Läpinäkyvä laskelma', d: 'Kuukausierä, kokonaiskustannus ja korot näkyvät ennen kuin annat yhtään henkilötietoa.' },
              { I: Lock, t: 'Yksityinen tila', d: 'Hakemus, liitteet ja viestit vain sinun ja käsittelijöiden nähtävillä.' },
              { I: MessagesSquare, t: 'Kirjallinen vastaus', d: 'Kysymykset ja päätökset tulevat hakemuksen viestiketjuun, ei satunnaisiin puheluihin.' },
              { I: Scale, t: 'Vastuullinen arvio', d: 'Katsomme budjettiasi kokonaisuutena. Emme lupaa tulosta etukäteen.' },
            ].map(({ I, t, d }) => (
              <article key={t} data-rv><span className="kl-ico"><I size={26} aria-hidden="true" /></span><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="kl-sec kl-dark" aria-labelledby="l-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Lainaratkaisut</span><h2 id="l-t">Yksi projekti, oikea luottomuoto.</h2><p>Jokaisella oppaalla on käyttötarkoitukset, tarkistettavat kohdat ja käytännön vinkki.</p></div>
          <div className="kl-loans">
            <Link href="/personal-loan/" className="kl-loan wide" data-rv data-testid="card-personal-loan">
              <img src={img('projet-personnel.jpg')} alt="" />
              <small>Suosituin aloituspiste</small><strong>Henkilökohtainen laina: kiinteä summa, kiinteä kesto, vapaa käyttö.</strong>
              <span className="go">Tutustu lainaan<ArrowRight size={15} aria-hidden="true" /></span>
            </Link>
            {featured.map((c) => (
              <Link key={c.slug} href={creditHref(c.slug)} className="kl-loan" data-rv data-testid={`card-${c.slug}`}>
                <img src={img(c.image)} alt="" />
                <small>{c.kicker}</small><strong>{c.label}</strong>
                <span className="go">Lue opas<ChevronRight size={15} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
          <div className="kl-chips">
            {credits.filter((c) => !featured.includes(c)).map((c) => <Link key={c.slug} href={creditHref(c.slug)} data-testid={`chip-${c.slug}`}>{c.label}</Link>)}
          </div>
        </div>
      </section>

      <section className="kl-sec" aria-labelledby="s-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Näin se etenee</span><h2 id="s-t">Neljä vaihetta, ei yllätyksiä.</h2></div>
          <ol className="kl-steps" style={{ padding: 0 }}>
            {[
              { t: 'Simuloi', d: 'Kokeile summaa ja kestoa laskurissa. Mitään ei tallenneta.' },
              { t: 'Luo tili', d: 'Suojattu asiakastila sähköpostilla ja salasanalla.' },
              { t: 'Valmistele', d: 'Hanke, henkilötiedot, budjetti ja liitteet. Luonnos tallentuu.' },
              { t: 'Seuraa', d: 'Tiimi arvioi ja vastaa kirjallisesti. Tila päivittyy tilissäsi.' },
            ].map((s, i) => <li key={s.t} data-rv><span className="n">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>)}
          </ol>
          <div className="kl-center"><Link href="/demande-credit" className="button button-red" data-testid="link-steps-apply">Aloita hakemus<ArrowRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="kl-sec" style={{ paddingTop: 0 }} aria-labelledby="c-t">
        <div className="container">
          <div className="kl-calc" data-rv>
            <div className="kl-calc-in">
              <span className="kl-tag">Pikalaskuri</span>
              <h2 id="c-t">Paljonko kuukausierä voisi olla?</h2>
              <div className="kl-range">
                <label htmlFor="r-amt">Summa <output>{eur.format(amount)}</output></label>
                <input id="r-amt" type="range" min={500} max={50000} step={500} value={amount} onChange={(e) => setAmount(Number(e.target.value))} data-testid="input-range-amount" />
              </div>
              <div className="kl-range">
                <label htmlFor="r-m">Kesto <output>{months} kk</output></label>
                <input id="r-m" type="range" min={6} max={120} step={6} value={months} onChange={(e) => setMonths(Number(e.target.value))} data-testid="input-range-months" />
              </div>
            </div>
            <div className="kl-calc-out" aria-live="polite">
              <span>Arvioitu kuukausierä</span>
              <span className="big" data-testid="text-calc-monthly">{eur.format(est.monthly)}</span>
              <dl>
                <div><dt>Kokonaiskustannus</dt><dd>{eur.format(est.total)}</dd></div>
                <div><dt>Korot yhteensä</dt><dd>{eur.format(est.interest)}</dd></div>
              </dl>
              <p className="fine">Havainnollistava korko 5,9 %. Opetuksellinen arvio, ei tarjous.</p>
              <Link href="/simulation" className="button button-red" data-testid="link-calc-full">Tarkempi laskuri<ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="kl-sec" style={{ background: 'var(--tint)' }} aria-labelledby="w-t">
        <div className="container kl-why">
          <div className="kl-why-img" data-rv><img src={img('travaux-interieur.jpg')} alt="Valoisa remontoitava sisätila" /></div>
          <div data-rv>
            <span className="kl-tag">Ennen allekirjoitusta</span>
            <h2 id="w-t">Kolme asiaa, jotka kannattaa tarkistaa aina.</h2>
            <ul>
              <li><Check aria-hidden="true" /><div><b>Vertaa todellista vuosikorkoa</b><span>Ei nimelliskorkoa tai pelkkää kuukausierää.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Laske, mitä jää käteen</b><span>Elinkustannukset kaikkien kiinteiden menojen jälkeen.</span></div></li>
              <li><Check aria-hidden="true" /><div><b>Lue vakiomuotoiset tiedot</b><span>Eurooppalaiset kuluttajaluottotiedot, jotka luotonantajan on annettava.</span></div></li>
            </ul>
            <Link href="/guides/" className="button button-red" data-testid="link-guides">Lue oppaat<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="kl-sec kl-dark" aria-labelledby="d-t">
        <div className="container">
          <div className="kl-head" data-rv><span className="kl-tag">Valmistaudu</span><h2 id="d-t">Mitä hakemukseen tarvitaan.</h2><p>Tiimi voi pyytää tositteita hakemuksen lähettämisen jälkeen. Ne ladataan vain asiakastilisi kautta.</p></div>
          <div className="kl-docs">
            {[
              { I: IdCard, t: 'Henkilöllisyys', d: 'Nimi ja puhelinnumero hakemukseen, henkilöllisyystodistus vain pyydettäessä.' },
              { I: Wallet, t: 'Tulot ja menot', d: 'Kotitalouden nettotulot ja kuukausittaiset menot euroina.' },
              { I: HomeIcon, t: 'Asuminen ja työ', d: 'Asumismuoto ja työtilanne. Ei pankkitunnuksia, ei tiliotteiden automaattista hakua.' },
            ].map(({ I, t, d }) => <div key={t} data-rv><I size={28} aria-hidden="true" /><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="kl-sec" aria-labelledby="q-t">
        <div className="container kl-faq">
          <div data-rv><span className="kl-tag">Usein kysyttyä</span><h2 id="q-t">Kysymykset, joihin vastaamme suoraan.</h2><p style={{ color: 'var(--muted)' }}>Etkö löydä vastausta? <Link href="/contactez-nous/" style={{ color: 'var(--red-d)', fontWeight: 700 }}>Ota yhteyttä</Link>.</p></div>
          <div className="faq" data-rv>{faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </div>
      </section>

      <section className="kl-sec" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="kl-cta" data-rv>
            <div><h2>Valmis aloittamaan?</h2><p>Luonnos tallentuu, voit jatkaa myöhemmin. Lähettäminen ei sido sinua mihinkään.</p></div>
            <Link href="/demande-credit" className="button button-red" data-testid="link-cta-apply"><FileText size={17} aria-hidden="true" />Tee hakemus</Link>
          </div>
        </div>
      </section>
    </>
  );
}
