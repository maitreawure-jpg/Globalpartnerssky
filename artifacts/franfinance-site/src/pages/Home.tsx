import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ShieldCheck, Lock, Calculator, FileText, MessagesSquare, UserCheck, Check, IdCard, Wallet, Home as HomeIcon, Eye, Scale, ChevronRight, Upload, Files, CircleCheck } from 'lucide-react';
import { credits, creditHref, img } from '@/data';
import { computeLoan } from '@/pages/Simulation';
import { eur } from '@/lib/format';
import { useReveal } from '@/components/Reveal';

const faq = [
  { q: "Voiko tällä sivustolla lähettää rahoituspyynnön?", a: "Kyllä. Kirjaudu sisään tai luo tili ennen hakemuksen tai yhteydenottopyynnön lähettämistä. Pyyntö ei ole luottotarjous tai sopimus." },
  { q: "Kuka näkee tietoni?", a: "Hakemukset ja yhteydenotot tallennetaan asiakastilille ja ovat hakijan sekä valtuutetun tiimin nähtävissä. Älä lähetä pankkitunnuksia, salasanoja tai henkilötunnusta." },
  { q: "Mikä on todellinen vuosikorko?", a: "Todellinen vuosikorko sisältää korot ja pakolliset kulut. Se on lakisääteinen mittari kulutusluottojen vertailuun eurooppalaisilla markkinoilla." },
  { q: "Kuinka paljon aikaa peruutukseen on?", a: "Kulutusluotossa 14 kalenteripäivää sopimuksen allekirjoittamisesta." },
  { q: "Tallentaako laskuri syöttämäni luvut?", a: "Ei. Laskenta tapahtuu selaimessasi, eikä laskurin lukuja lähetetä." },
  { q: "Luvataanko minulle hyväksyntää?", a: "Ei. Emme lupaa hyväksyntää, korkoa tai aikataulua etukäteen. Yhteydenottopyyntö ei ole lainapäätös." },
];

const strip = ['Summat euroina', 'Turvallinen asiakastili', 'Ei pankkitunnuksia', 'Tarkista ehdot ennen päätöstä', 'Älä lähetä salaisia tietoja', 'Laskuri ei tallenna mitään'];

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
            <p>Tutustu vaihtoehtoihin ja arvioi kuukausierää. Kirjaudu sisään ennen hakemuksen tai yhteydenottopyynnön lähettämistä.</p>
            <div className="kl-actions">
              <Link href="/demande-credit" className="button button-red" data-testid="link-hero-apply">Hae nyt<ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-outline" data-testid="link-hero-sim"><Calculator size={17} aria-hidden="true" />Laske kuukausierä</Link>
            </div>
            <ul className="kl-trust">
              <li><Lock size={15} aria-hidden="true" />Suojattu asiakastili</li>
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
          <div className="kl-head" data-rv><span className="kl-tag">Miksi Globalpartnersky</span><h2 id="f-t">Rahoitustietoa, joka auttaa tekemään harkittuja valintoja.</h2><p>Tutustu tietoihin rauhassa ennen yhteydenottopyynnön lähettämistä.</p></div>
          <div className="kl-feat">
            {[
              { I: Eye, t: 'Läpinäkyvä laskelma', d: 'Kuukausierä, kokonaiskustannus ja korot näkyvät ennen kuin annat yhtään henkilötietoa.' },
              { I: Lock, t: 'Avoin aloitus', d: 'Voit lähettää yhteydenottopyynnön ilman kirjautumista tai käyttäjätiliä.' },
              { I: MessagesSquare, t: 'Selkeä yhteydenotto', d: 'Kerro viestissäsi hankkeen tarkoitus ja pyydä lisätietoa.' },
              { I: Scale, t: 'Harkitse ennen päätöstä', d: 'Arvioi kustannuksia ja takaisinmaksukykyä. Emme lupaa tulosta etukäteen.' },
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
              { t: 'Lähetä pyyntö', d: 'Kirjaudu sisään ja täytä yhteydenotto- tai hakemuslomake.' },
              { t: 'Tiimi tarkastelee', d: 'Pyyntö tallennetaan suojattuun käsittelyjonoon asiakastilillesi.' },
              { t: 'Sovi jatkosta', d: 'Mahdollisista ehdoista ja jatkotoimista sovitaan erikseen.' },
            ].map((s, i) => <li key={s.t} data-rv><span className="n">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>)}
          </ol>
          <div className="kl-center"><Link href="/demande-credit" className="button button-red" data-testid="link-steps-apply">Hae nyt<ArrowRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="kl-sec public-intake-promo" aria-labelledby="public-intake-title">
        <div className="container public-intake-promo-grid">
          <div className="public-intake-art" aria-hidden="true">
            <div className="intake-art-orbit orbit-one" />
            <div className="intake-art-orbit orbit-two" />
            <div className="intake-art-card intake-art-card-back"><CircleCheck size={24} /></div>
            <div className="intake-art-card intake-art-card-front">
              <span className="intake-art-icon"><Files size={27} /></span>
              <span className="intake-art-line line-long" />
              <span className="intake-art-line" />
              <span className="intake-art-file"><FileText size={17} /> Liite PDF</span>
            </div>
            <span className="intake-art-badge"><Upload size={18} /></span>
          </div>
          <div className="public-intake-promo-copy">
            <span className="kl-tag">Lomake Globalpartnerskylle</span>
            <h2 id="public-intake-title">Lähetä yhteystietosi ja pyydetyt liitteet.</h2>
            <p>Täytä etu- ja sukunimesi ja lisää käsittelyä varten pyydetyt tiedostot. Et tarvitse käyttäjätiliä.</p>
            <p className="public-intake-promo-note"><ShieldCheck size={17} /> Tiedostot näkyvät vain valtuutetuille ylläpitäjille. Älä liitä pankkitunnuksia, salasanoja tai henkilötunnusta.</p>
            <Link href="/laheta-tietoja" className="button button-red" data-testid="link-public-intake">
              Siirry lomakkeelle<ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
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
          <div className="kl-head" data-rv><span className="kl-tag">Valmistaudu</span><h2 id="d-t">Mitä viestissä kannattaa kertoa.</h2><p>Kerro hankkeesta ja haluamastasi yhteydenottotavasta. Älä lähetä arkaluonteisia tietoja.</p></div>
          <div className="kl-docs">
            {[
              { I: IdCard, t: 'Yhteystiedot', d: 'Nimesi ja sähköpostiosoitteesi, jotta viesti voidaan käsitellä.' },
              { I: Wallet, t: 'Hankkeen kuvaus', d: 'Kuvaile lyhyesti, mihin rahoitusta harkitset.' },
              { I: HomeIcon, t: 'Arvioitu summa', d: 'Halutessasi lisää alustava euromäärä. Älä lähetä pankkitunnuksia.' },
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
            <div><h2>Valmis lähettämään pyynnön?</h2><p>Kirjaudu sisään tai luo tili. Yhteydenottopyyntö ei sido sinua lainasopimukseen.</p></div>
            <Link href="/demande-credit" className="button button-red" data-testid="link-cta-apply"><FileText size={17} aria-hidden="true" />Hae nyt</Link>
          </div>
        </div>
      </section>
    </>
  );
}
