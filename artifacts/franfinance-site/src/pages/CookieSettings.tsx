import { useEffect, useState } from 'react';
import { Cookie, Check } from 'lucide-react';
import { saveChoice, resetChoice, useCookieChoice } from '@/lib/cookies';
import { fmtDateTime } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function CookieSettings() {
  useMeta("Evästeasetukset — Globalpartnersky");
  const choice = useCookieChoice();
  const [pref, setPref] = useState(choice?.preferences ?? false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setPref(choice?.preferences ?? false); }, [choice]);
  return (
    <>
      <section className="page-hero"><div className="container">
        <span className="eyebrow"><Cookie size={15} aria-hidden="true" /> Evästeet</span>
        <h1>Valintasi tallennetaan laitteellesi.</h1>
        <p>Globalpartnersky ei käytä mainosevästeitä eikä kävijäseurantaa. Valintasi tallennetaan selaimeesi ja voit muuttaa niitä milloin tahansa.</p>
      </div></section>
      <section className="section"><div className="container narrow">
        <div className="cookie-row">
          <div><h3>Välttämättömät evästeet</h3><p>Suojattu istunto asiakassivuille ja suojaus väärinkäytöksiä vastaan. Nämä ovat välttämättömiä, eikä niitä voi poistaa käytöstä.</p></div>
          <span className="pill ok">Aina käytössä</span>
        </div>
        <div className="cookie-row">
          <div><h3>Näyttöasetukset</h3><p>Evästevalintojesi ja keskeneräisten lomakemerkintöjen paikallinen tallennus vain tällä laitteella.</p></div>
          <label className="switch"><input type="checkbox" checked={pref} onChange={(e) => { setPref(e.target.checked); setSaved(false); }} data-testid="switch-preferences" /><span aria-hidden="true" /><b className="sr">Salli asetukset</b></label>
        </div>
        <div className="cookie-row muted">
          <div><h3>Kävijäseuranta ja mainonta</h3><p>Ei käytössä tällä sivustolla. Kolmannen osapuolen seurantaa ei ladata.</p></div>
          <span className="pill">Ei yhtään</span>
        </div>
        <div className="row-actions">
          <button type="button" className="button button-red" onClick={() => { saveChoice(pref); setSaved(true); }} data-testid="button-save-cookies">Tallenna valintani</button>
          <button type="button" className="btn-line" onClick={() => { resetChoice(); setSaved(false); }} data-testid="button-reset-cookies">Palauta oletukset</button>
          {saved && <span className="saved" role="status"><Check size={16} /> Valinta tallennettu</span>}
        </div>
        <p className="fine" data-testid="text-cookie-state">{choice ? `Nykyinen valinta tallennettu ${fmtDateTime(choice.decidedAt)}: välttämättömät evästeet${choice.preferences ? " ja asetukset" : " vain"}.` : "Valintoja ei ole vielä tallennettu."}</p>
      </div></section>
    </>
  );
}
