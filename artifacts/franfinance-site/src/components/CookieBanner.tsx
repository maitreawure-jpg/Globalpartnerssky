import { Link } from 'wouter';
import { Cookie } from 'lucide-react';
import { saveChoice, useCookieChoice } from '@/lib/cookies';

export function CookieBanner() {
  const choice = useCookieChoice();
  if (choice) return null;
  return (
    <div className="cookie-bar" role="dialog" aria-live="polite" aria-label="Preferenze sui cookie" data-testid="cookie-banner">
      <Cookie size={22} aria-hidden="true" />
      <p>Questo sito utilizza solo cookie necessari (sessione protetta). Non utilizziamo cookie pubblicitari o di tracciamento. Puoi consentire il salvataggio delle preferenze di visualizzazione.</p>
      <div className="cookie-actions">
        <button type="button" className="btn-line" onClick={() => saveChoice(false)} data-testid="button-cookie-refuse">Solo i necessari</button>
        <button type="button" className="btn-solid" onClick={() => saveChoice(true)} data-testid="button-cookie-accept">Consenti le preferenze</button>
        <Link href="/gestion-des-cookies/" className="cookie-more">Impostazioni</Link>
      </div>
    </div>
  );
}
