import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from 'wouter';
import { CheckCircle2, Send, Copy } from 'lucide-react';
import { useCreateInquiry, type InquiryInputKind, type InquiryReceipt, type Profile } from '@workspace/api-client-react';
import { errMsg } from '@/lib/format';

type Draft = { name: string; email: string; phone: string; message: string };
const empty: Draft = { name: '', email: '', phone: '', message: '' };

export const INQUIRY_COPY: Record<InquiryInputKind, { button: string; messageLabel: string; placeholder: string; phoneRequired?: boolean }> = {
  contact: { button: "Invia il messaggio", messageLabel: "Il tuo messaggio", placeholder: "Descrivi la tua domanda o il tuo progetto." },
  callback: { button: "Richiedi di essere richiamato", messageLabel: "Argomento e orari preferiti", placeholder: "Ad esempio, una domanda sul consolidamento dei prestiti; disponibile nei giorni feriali dopo le 17.", phoneRequired: true },
  complaint: { button: "Invia un reclamo", messageLabel: "Oggetto del reclamo", placeholder: "Specifica i fatti, le date e, se disponibile, il riferimento della tua richiesta." },
  unsubscribe: { button: "Conferma la disiscrizione", messageLabel: 'Ulteriori informazioni', placeholder: "Ad esempio: non desidero più ricevere messaggi da Globalpartnersky." },
  insurance: { button: "Invia la tua domanda", messageLabel: "Esigenze assicurative", placeholder: "Ad esempio, assicurazione del finanziamento per una ristrutturazione o domande sulle garanzie." },
  cashback: { button: "Invia", messageLabel: "Il tuo messaggio", placeholder: '' },
};

export function InquiryForm({ kind, defaultMessage = '', profile }: { kind: InquiryInputKind; defaultMessage?: string; profile?: Profile }) {
  const key = `gps-inquiry-${kind}`;
  const submissionStorageKey = `${key}-submission`;
  const copy = INQUIRY_COPY[kind];
  const [d, setD] = useState<Draft>(() => {
    const fromProfile = {
      name: profile?.name ?? '',
      email: profile?.email ?? '',
      phone: profile?.phone ?? '',
      message: defaultMessage,
    };
    if (kind === 'contact') return fromProfile;
    try { const raw = sessionStorage.getItem(key); if (raw) return { ...fromProfile, ...JSON.parse(raw) as Draft }; } catch { /* ignore */ }
    return fromProfile;
  });
  const [submissionKey, setSubmissionKey] = useState(() => {
    try {
      const previous = sessionStorage.getItem(submissionStorageKey);
      if (previous && /^[0-9a-f-]{36}$/i.test(previous)) return previous;
      const next = crypto.randomUUID();
      sessionStorage.setItem(submissionStorageKey, next);
      return next;
    } catch { return crypto.randomUUID(); }
  });
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof Draft | 'consent', string>>>({});
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const create = useCreateInquiry();
  const [, navigate] = useLocation();

  useEffect(() => {
    try {
      if (kind === 'contact') sessionStorage.removeItem(key);
      else if (!receipt) sessionStorage.setItem(key, JSON.stringify(d));
    } catch { /* storage may be disabled */ }
  }, [d, key, kind, receipt]);

  const refreshSubmissionKey = () => {
    const next = crypto.randomUUID();
    setSubmissionKey(next);
    try { sessionStorage.setItem(submissionStorageKey, next); } catch { /* storage may be disabled */ }
  };
  const set = (k: keyof Draft) => (v: string) => {
    setD((p) => ({ ...p, [k]: v }));
    refreshSubmissionKey();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (d.name.trim().length < 2) er.name = "Inserisci il tuo nome (almeno 2 caratteri).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) er.email = "Inserisci un indirizzo e-mail valido.";
    const ph = d.phone.replace(/\s/g, '');
    if (copy.phoneRequired && ph.length < 8) er.phone = "Il numero di telefono è necessario per essere richiamato.";
    else if (ph && (ph.length < 8 || ph.length > 25)) er.phone = "Numero non valido.";
    if (d.message.trim().length < 5) er.message = "Il messaggio deve contenere almeno 5 caratteri.";
    if (!consent) er.consent = "È necessario prestare il consenso per elaborare la richiesta.";
    setErrors(er);
    if (Object.keys(er).length) return;
    create.mutate({ data: { kind, name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim() || undefined, message: d.message.trim(), consent: true, website, submissionKey } }, {
      onSuccess: (r) => {
        try { sessionStorage.removeItem(submissionStorageKey); } catch { /* storage may be disabled */ }
        try { sessionStorage.removeItem(key); } catch { /* storage may be disabled */ }
        navigate(`/espace-client/messages/${r.id}`);
      },
    });
  };

  if (receipt) {
    return (
      <div className="receipt" role="status" data-testid="inquiry-receipt">
        <CheckCircle2 size={34} aria-hidden="true" />
        <h3>Richiesta salvata</h3>
        <p>{receipt.message}</p>
        {receipt.reference && <div className="ref-box"><span>Riferimento</span><strong data-testid="text-inquiry-reference">{receipt.reference}</strong>
          <button type="button" className="icon-btn sm" aria-label="Copia il riferimento" onClick={() => navigator.clipboard?.writeText(receipt.reference!)}><Copy size={15} /></button>
        </div>}
        <p className="fine">{receipt.reference ? 'La tua richiesta è stata inserita nella coda di elaborazione.' : 'Il tuo messaggio è stato salvato nell’area clienti.'}</p>
        <button type="button" className="btn-line" onClick={() => setReceipt(null)}>Invia un'altra richiesta</button>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate data-testid={`form-inquiry-${kind}`}>
      <div className="form-row">
        <Field id="name" label="Nome e cognome" value={d.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Field id="email" label="Indirizzo e-mail" type="email" value={d.email} onChange={set('email')} error={errors.email} autoComplete="email" />
      </div>
      <Field id="phone" label={copy.phoneRequired ? 'Numero di telefono' : "Telefono (facoltativo)"} type="tel" value={d.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
      <label className="f">
        <span>{copy.messageLabel}</span>
        <textarea rows={5} value={d.message} placeholder={copy.placeholder} maxLength={4000} onChange={(e) => set('message')(e.target.value)}
          aria-invalid={!!errors.message} data-testid="input-message" />
        {errors.message && <small className="err">{errors.message}</small>}
      </label>
      <div className="hp" aria-hidden="true">
        <label>Sito web<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); refreshSubmissionKey(); }} data-testid="checkbox-consent" />
        <span>Acconsento al trattamento di questi dati da parte di Globalpartnersky per gestire la richiesta di contatto. Non inserire nel messaggio credenziali bancarie o password.</span>
      </label>
      {errors.consent && <small className="err">{errors.consent}</small>}
      {create.isError && <p className="form-error" role="alert">{errMsg(create.error, "Invio non riuscito. I dati non sono stati trasmessi. Riprova.")}</p>}
      <button type="submit" className="button button-red" disabled={create.isPending} data-testid="button-submit-inquiry">
        {create.isPending ? "Invio in corso…" : copy.button} <Send size={16} aria-hidden="true" />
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
