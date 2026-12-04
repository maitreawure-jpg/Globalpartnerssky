import { useEffect, useState } from 'react';
import { Cookie, Check } from 'lucide-react';
import { saveChoice, resetChoice, useCookieChoice } from '@/lib/cookies';
import { fmtDateTime } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function CookieSettings() {
  useMeta("Impostazioni dei cookie — Globalpartnersky");
  const choice = useCookieChoice();
  const [pref, setPref] = useState(choice?.preferences ?? false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setPref(choice?.preferences ?? false); }, [choice]);
  return (
    <>
      <section className="page-hero"><div className="container">
        <span className="eyebrow"><Cookie size={15} aria-hidden="true" /> Cookie</span>
        <h1>Le tue preferenze vengono salvate sul dispositivo.</h1>
        <p>Globalpartnersky non utilizza cookie pubblicitari né strumenti di tracciamento dei visitatori. Le tue preferenze vengono salvate nel browser e puoi modificarle in qualsiasi momento.</p>
      </div></section>
      <section className="section"><div className="container narrow">
        <div className="cookie-row">
          <div><h3>Cookie necessari</h3><p>Sessione protetta per l'area clienti e protezione dagli abusi. Sono indispensabili e non possono essere disattivati.</p></div>
          <span className="pill ok">Sempre attivi</span>
        </div>
        <div className="cookie-row">
          <div><h3>Preferenze di visualizzazione</h3><p>Salvataggio locale delle preferenze sui cookie e delle bozze dei moduli, solo su questo dispositivo.</p></div>
          <label className="switch"><input type="checkbox" checked={pref} onChange={(e) => { setPref(e.target.checked); setSaved(false); }} data-testid="switch-preferences" /><span aria-hidden="true" /><b className="sr">Consenti le preferenze</b></label>
        </div>
        <div className="cookie-row muted">
          <div><h3>Tracciamento e pubblicità</h3><p>Non vengono utilizzati su questo sito. Non vengono caricati strumenti di tracciamento di terze parti.</p></div>
          <span className="pill">Nessuno</span>
        </div>
        <div className="row-actions">
          <button type="button" className="button button-red" onClick={() => { saveChoice(pref); setSaved(true); }} data-testid="button-save-cookies">Salva le mie preferenze</button>
          <button type="button" className="btn-line" onClick={() => { resetChoice(); setSaved(false); }} data-testid="button-reset-cookies">Ripristina le impostazioni predefinite</button>
          {saved && <span className="saved" role="status"><Check size={16} /> Preferenza salvata</span>}
        </div>
        <p className="fine" data-testid="text-cookie-state">{choice ? `Preferenza attuale salvata il ${fmtDateTime(choice.decidedAt)}: cookie necessari${choice.preferences ? " e preferenze" : " soltanto"}.` : "Non hai ancora salvato le preferenze."}</p>
      </div></section>
    </>
  );
}
