import { useEffect, useState } from 'react';
import { Cookie, Check } from 'lucide-react';
import { saveChoice, resetChoice, useCookieChoice } from '@/lib/cookies';
import { fmtDateTime } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function CookieSettings() {
  useMeta('Gestion des cookies — Globalpartnersky');
  const choice = useCookieChoice();
  const [pref, setPref] = useState(choice?.preferences ?? false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setPref(choice?.preferences ?? false); }, [choice]);
  return (
    <>
      <section className="page-hero"><div className="container">
        <span className="eyebrow"><Cookie size={15} aria-hidden="true" /> Cookies</span>
        <h1>Vos choix, conservés sur votre appareil.</h1>
        <p>Globalpartnersky n’utilise aucun cookie publicitaire ni outil de mesure d’audience. Votre choix est enregistré dans votre navigateur et modifiable à tout moment.</p>
      </div></section>
      <section className="section"><div className="container narrow">
        <div className="cookie-row">
          <div><h3>Cookies nécessaires</h3><p>Session de connexion sécurisée à l’espace client et protection contre les abus. Indispensables, ils ne peuvent pas être désactivés.</p></div>
          <span className="pill ok">Toujours actifs</span>
        </div>
        <div className="cookie-row">
          <div><h3>Préférences d’affichage</h3><p>Mémorisation locale de votre choix de cookies et de vos saisies de formulaire non envoyées, sur cet appareil uniquement.</p></div>
          <label className="switch"><input type="checkbox" checked={pref} onChange={(e) => { setPref(e.target.checked); setSaved(false); }} data-testid="switch-preferences" /><span aria-hidden="true" /><b className="sr">Autoriser les préférences</b></label>
        </div>
        <div className="cookie-row muted">
          <div><h3>Mesure d’audience et publicité</h3><p>Non utilisées sur ce site. Aucun traceur tiers n’est chargé.</p></div>
          <span className="pill">Aucun</span>
        </div>
        <div className="row-actions">
          <button type="button" className="button button-red" onClick={() => { saveChoice(pref); setSaved(true); }} data-testid="button-save-cookies">Enregistrer mes choix</button>
          <button type="button" className="btn-line" onClick={() => { resetChoice(); setSaved(false); }} data-testid="button-reset-cookies">Réinitialiser</button>
          {saved && <span className="saved" role="status"><Check size={16} /> Choix enregistré</span>}
        </div>
        <p className="fine" data-testid="text-cookie-state">{choice ? `Choix actuel enregistré le ${fmtDateTime(choice.decidedAt)} : nécessaires${choice.preferences ? ' + préférences' : ' uniquement'}.` : 'Aucun choix enregistré pour le moment.'}</p>
      </div></section>
    </>
  );
}
