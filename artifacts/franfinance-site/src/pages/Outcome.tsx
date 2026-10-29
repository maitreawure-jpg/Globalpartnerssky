import { Link } from 'wouter';
import { ArrowRight, Check, Info, FolderOpen, Compass } from 'lucide-react';
import { useMeta } from '@/lib/meta';
import { useMe } from '@/components/Guards';

export function ThankYou() {
  useMeta('Kiitos — KL-FINANCE');
  const { isSignedIn } = useMe();
  return (
    <section className="kl-out">
      <div className="container">
        <div className="kl-out-card reveal" data-testid="page-thank-you">
          <span className="kl-out-badge"><FolderOpen size={34} aria-hidden="true" /></span>
          <h1>Kiitos, että käytit KL-FINANCEa.</h1>
          <p>Tämä sivu ei itsessään vahvista hakemusta. Hakemuksesi todellinen tila näkyy vain asiakastilissäsi, jossa jokainen lähetetty hakemus saa viitenumeron.</p>
          <ul className="kl-out-list">
            <li><Check size={18} aria-hidden="true" />Lähetetyn hakemuksen tunnistat viitenumerosta ja tilasta "Lähetetty" asiakastilissä.</li>
            <li><Check size={18} aria-hidden="true" />Tiimi vastaa kirjallisesti hakemuksen viestiketjuun.</li>
            <li><Info size={18} aria-hidden="true" />Lähettäminen ei ole luottotarjous eikä sopimus.</li>
          </ul>
          <div className="gate-actions" style={{ justifyContent: 'flex-start' }}>
            <Link href={isSignedIn ? '/espace-client' : '/sign-in'} className="button button-red" data-testid="link-ty-space">{isSignedIn ? 'Avaa asiakastilini' : 'Kirjaudu tarkistamaan tila'}<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/" className="button button-navy-line" data-testid="link-ty-home">Etusivulle</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Rejected() {
  useMeta('Kun vastaus on kielteinen — KL-FINANCE');
  const { isSignedIn } = useMe();
  return (
    <section className="kl-out">
      <div className="container">
        <div className="kl-out-card reveal" data-testid="page-rejected">
          <span className="kl-out-badge y"><Compass size={34} aria-hidden="true" /></span>
          <h1>Jos hakemukseen tuli kielteinen vastaus.</h1>
          <p>Tämä on yleinen ohjesivu, ei päätös. Hakemuksesi todellinen tila ja mahdollinen perustelu näkyvät vain asiakastilissäsi.</p>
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
