import { Link } from 'wouter';
import { Cookie } from 'lucide-react';
import { saveChoice, useCookieChoice } from '@/lib/cookies';

export function CookieBanner() {
  const choice = useCookieChoice();
  if (choice) return null;
  return (
    <div className="cookie-bar" role="dialog" aria-live="polite" aria-label="Choix des cookies" data-testid="cookie-banner">
      <Cookie size={22} aria-hidden="true" />
      <p>Ce site utilise uniquement des cookies nécessaires (session de connexion sécurisée). Aucun cookie publicitaire ni de mesure d’audience n’est déposé. Vous pouvez autoriser la mémorisation de vos préférences d’affichage.</p>
      <div className="cookie-actions">
        <button type="button" className="btn-line" onClick={() => saveChoice(false)} data-testid="button-cookie-refuse">Nécessaires uniquement</button>
        <button type="button" className="btn-solid" onClick={() => saveChoice(true)} data-testid="button-cookie-accept">Autoriser les préférences</button>
        <Link href="/gestion-des-cookies/" className="cookie-more">Paramétrer</Link>
      </div>
    </div>
  );
}
