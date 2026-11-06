import { Link, useSearch } from 'wouter';
import { ArrowRight, Check, Info, Compass } from 'lucide-react';
import { useMeta } from '@/lib/meta';
import { useMe } from '@/components/Guards';
import { Brand } from '@/components/Layout';

export function ThankYou() {
  useMeta('Kiitos — Globalpartnersky');
  const search = useSearch();
  const isLoan = new URLSearchParams(search).get('type') === 'loan';
  const isFiles = new URLSearchParams(search).get('type') === 'files';
  return (
    <section className="thank-you-page" data-testid="page-thank-you">
      <div className="thank-you-card">
        <Brand />
        <span className="thank-you-kicker"><Check size={15} aria-hidden="true" /> Pyyntö vastaanotettu</span>
        <h1>{isFiles ? 'Kiitos, tietosi on vastaanotettu.' : isLoan ? 'Hakemuksesi on lähetetty.' : 'Viestisi on lähetetty.'}</h1>
        <p>{isFiles ? 'Lähettämäsi tiedot ja liitteet on välitetty Globalpartnerskylle käsiteltäviksi.' : 'Kiitos yhteydenotostasi. Lomakkeesi on välitetty Globalpartnerskylle käsiteltäväksi.'}</p>
        {isLoan && <p className="thank-you-note">Hakemuksen lähettäminen ei ole luottotarjous eikä takaa luoton myöntämistä.</p>}
        <Link href="/" className="thank-you-home" data-testid="link-ty-home">Etusivulle<ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export function Rejected() {
  useMeta('Tietoa päätöksistä — Globalpartnersky');
  const { isSignedIn } = useMe();
  return (
    <section className="kl-out">
      <div className="container">
        <div className="kl-out-card reveal" data-testid="page-rejected">
          <span className="kl-out-badge y"><Compass size={34} aria-hidden="true" /></span>
          <h1>Jos hakemukseen tuli kielteinen vastaus.</h1>
          <p>Tämä on yleinen ohjesivu, ei päätös eikä vastaus yksittäiseen yhteydenottopyyntöön.</p>
          <ul className="kl-out-list">
            <li><Check size={18} aria-hidden="true" />Lue perustelu hakemuksen viestiketjusta ja kysy tarvittaessa lisää.</li>
            <li><Check size={18} aria-hidden="true" />Tarkista budjetti: pienempi summa tai lyhyempi laina voi olla kestävämpi.</li>
            <li><Check size={18} aria-hidden="true" />Toistuvissa maksuvaikeuksissa maksuton talous- ja velkaneuvonta voi auttaa.</li>
            <li><Info size={18} aria-hidden="true" />Voit tehdä reklamaation, jos koet käsittelyn virheelliseksi.</li>
          </ul>
          <div className="gate-actions" style={{ justifyContent: 'flex-start' }}>
            <Link href={isSignedIn ? '/espace-client' : '/sign-in'} className="button button-red" data-testid="link-rj-space">{isSignedIn ? 'Avaa asiakastilini' : 'Kirjaudu'}<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/simulation" className="button button-navy-line" data-testid="link-rj-sim">Simuloi uudelleen</Link>
            <Link href="/reclamations/" className="button button-navy-line" data-testid="link-rj-complaint">Reklamaatio</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
