import { Link } from 'wouter';
import { Cookie } from 'lucide-react';
import { saveChoice, useCookieChoice } from '@/lib/cookies';

export function CookieBanner() {
  const choice = useCookieChoice();
  if (choice) return null;
  return (
    <div className="cookie-bar" role="dialog" aria-live="polite" aria-label="Evästeiden valinta" data-testid="cookie-banner">
      <Cookie size={22} aria-hidden="true" />
      <p>Tämä sivusto käyttää vain välttämättömiä evästeitä (suojattu istunto). Emme käytä mainonta- tai kävijäseurantaevästeitä. Voit sallia näyttöasetustesi tallentamisen.</p>
      <div className="cookie-actions">
        <button type="button" className="btn-line" onClick={() => saveChoice(false)} data-testid="button-cookie-refuse">Vain välttämättömät</button>
        <button type="button" className="btn-solid" onClick={() => saveChoice(true)} data-testid="button-cookie-accept">Salli asetukset</button>
        <Link href="/gestion-des-cookies/" className="cookie-more">Asetukset</Link>
      </div>
    </div>
  );
}
