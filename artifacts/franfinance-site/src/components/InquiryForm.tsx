import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Send, Copy } from 'lucide-react';
import { useCreateInquiry, type InquiryInputKind, type InquiryReceipt } from '@workspace/api-client-react';
import { errMsg } from '@/lib/format';

type Draft = { name: string; email: string; phone: string; message: string };
const empty: Draft = { name: '', email: '', phone: '', message: '' };

export const INQUIRY_COPY: Record<InquiryInputKind, { button: string; messageLabel: string; placeholder: string; phoneRequired?: boolean }> = {
  contact: { button: 'Envoyer mon message', messageLabel: 'Votre message', placeholder: 'Décrivez votre question ou votre projet.' },
  callback: { button: 'Demander un rappel', messageLabel: 'Motif et créneaux souhaités', placeholder: 'Ex. : question sur un regroupement de crédits, disponible en semaine après 17 h.', phoneRequired: true },
  complaint: { button: 'Déposer ma réclamation', messageLabel: 'Objet de la réclamation', placeholder: 'Précisez les faits, les dates et, le cas échéant, la référence de votre dossier.' },
  unsubscribe: { button: 'Confirmer ma désinscription', messageLabel: 'Précisions', placeholder: 'Ex. : je ne souhaite plus recevoir de communications de Globalpartnersky.' },
  insurance: { button: 'Envoyer ma question', messageLabel: 'Votre besoin en assurance', placeholder: 'Ex. : assurance emprunteur pour un prêt travaux, questions sur les garanties.' },
  cashback: { button: 'Envoyer', messageLabel: 'Votre message', placeholder: '' },
};

export function InquiryForm({ kind, defaultMessage = '' }: { kind: InquiryInputKind; defaultMessage?: string }) {
  const key = `gps-inquiry-${kind}`;
  const copy = INQUIRY_COPY[kind];
  const [d, setD] = useState<Draft>(() => {
    try { const raw = sessionStorage.getItem(key); if (raw) return JSON.parse(raw) as Draft; } catch { /* ignore */ }
    return { ...empty, message: defaultMessage };
  });
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof Draft | 'consent', string>>>({});
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const create = useCreateInquiry();

  useEffect(() => { if (!receipt) sessionStorage.setItem(key, JSON.stringify(d)); }, [d, key, receipt]);

  const set = (k: keyof Draft) => (v: string) => setD((p) => ({ ...p, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (d.name.trim().length < 2) er.name = 'Indiquez votre nom (2 caractères minimum).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) er.email = 'Indiquez une adresse e-mail valide.';
    const ph = d.phone.replace(/\s/g, '');
    if (copy.phoneRequired && ph.length < 8) er.phone = 'Un numéro est nécessaire pour être rappelé.';
    else if (ph && (ph.length < 8 || ph.length > 25)) er.phone = 'Numéro invalide.';
    if (d.message.trim().length < 5) er.message = 'Votre message doit contenir au moins 5 caractères.';
    if (!consent) er.consent = 'Votre accord est nécessaire pour traiter la demande.';
    setErrors(er);
    if (Object.keys(er).length) return;
    create.mutate({ data: { kind, name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim() || undefined, message: d.message.trim(), consent: true, website } }, {
      onSuccess: (r) => { sessionStorage.removeItem(key); setReceipt(r); setD(empty); setConsent(false); },
    });
  };

  if (receipt) {
    return (
      <div className="receipt" role="status" data-testid="inquiry-receipt">
        <CheckCircle2 size={34} aria-hidden="true" />
        <h3>Demande enregistrée</h3>
        <p>{receipt.message}</p>
        <div className="ref-box"><span>Référence</span><strong data-testid="text-inquiry-reference">{receipt.reference}</strong>
          <button type="button" className="icon-btn sm" aria-label="Copier la référence" onClick={() => navigator.clipboard?.writeText(receipt.reference)}><Copy size={15} /></button>
        </div>
        <p className="fine">Votre demande figure dans la file de traitement de l’équipe. Conservez cette référence pour tout échange ultérieur. Aucun appel ni aucun envoi n’a encore eu lieu à ce stade.</p>
        <button type="button" className="btn-line" onClick={() => setReceipt(null)}>Faire une autre demande</button>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate data-testid={`form-inquiry-${kind}`}>
      <div className="form-row">
        <Field id="name" label="Nom et prénom" value={d.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Field id="email" label="Adresse e-mail" type="email" value={d.email} onChange={set('email')} error={errors.email} autoComplete="email" />
      </div>
      <Field id="phone" label={copy.phoneRequired ? 'Téléphone' : 'Téléphone (facultatif)'} type="tel" value={d.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
      <label className="f">
        <span>{copy.messageLabel}</span>
        <textarea rows={5} value={d.message} placeholder={copy.placeholder} maxLength={4000} onChange={(e) => set('message')(e.target.value)}
          aria-invalid={!!errors.message} data-testid="input-message" />
        {errors.message && <small className="err">{errors.message}</small>}
      </label>
      <div className="hp" aria-hidden="true">
        <label>Site web<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-testid="checkbox-consent" />
        <span>J’accepte que Globalpartnersky utilise ces informations uniquement pour traiter cette demande. Elles sont consultées par l’équipe autorisée et ne sont pas cédées.</span>
      </label>
      {errors.consent && <small className="err">{errors.consent}</small>}
      {create.isError && <p className="form-error" role="alert">{errMsg(create.error, 'L’envoi a échoué. Vos saisies sont conservées : réessayez.')}</p>}
      <button type="submit" className="button button-red" disabled={create.isPending} data-testid="button-submit-inquiry">
        {create.isPending ? 'Envoi en cours…' : copy.button} <Send size={16} aria-hidden="true" />
      </button>
    </form>
  );
}

export function Field({ id, label, value, onChange, error, type = 'text', autoComplete, hint, inputMode, min, max, step }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; type?: string; autoComplete?: string; hint?: string;
  inputMode?: 'numeric' | 'decimal' | 'tel' | 'email' | 'text'; min?: number; max?: number; step?: number;
}) {
  return (
    <label className="f" htmlFor={`f-${id}`}>
      <span>{label}</span>
      <input id={`f-${id}`} type={type} value={value} autoComplete={autoComplete} inputMode={inputMode} min={min} max={max} step={step}
        onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `e-${id}` : hint ? `h-${id}` : undefined} data-testid={`input-${id}`} />
      {hint && !error && <small id={`h-${id}`} className="hint">{hint}</small>}
      {error && <small id={`e-${id}`} className="err">{error}</small>}
    </label>
  );
}
