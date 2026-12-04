import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowRight, Send, ShieldCheck } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Control } from 'react-hook-form';
import { z } from 'zod';
import { useSendLoanRequest, type LoanRequestInput } from '@workspace/api-client-react';
import { Form, FormField } from '@/components/ui/form';
import { errMsg } from '@/lib/format';

const locations = [
  'Helsinki', 'Espoo', 'Vantaa', 'Tampere', 'Oulu', 'Turku', 'Jyväskylä',
  'Kuopio', 'Lahti', 'Pori', 'Kouvola', 'Joensuu', 'Lappeenranta', 'Vaasa',
  'Seinäjoki', 'Rovaniemi', 'Hämeenlinna', 'Mikkeli', 'Kokkola', 'Kajaani',
  'Porvoo', 'Kotka', 'Rauma', 'Muu kunta',
];

const choice = (values: string[], message: string) => z.string().refine((value) => values.includes(value), message);
const amount = (maximum: number, message: string) => z.string().refine(
  (value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= maximum,
  message,
);
const loanDraftSchema = z.object({
  loanType: choice(['personal', 'business'], 'Seleziona il tipo di prestito.'),
  employmentType: choice(['private_sector', 'public_sector', 'self_employed'], 'Seleziona la tua situazione lavorativa.'),
  name: z.string().trim().min(2, 'Inserisci il tuo nome.').max(120, 'Il nome è troppo lungo.'),
  phone: z.string().trim()
    .regex(/^[+\d(). -]{8,25}$/, 'Controlla il numero di telefono.')
    .refine((value) => { const digits = value.replace(/\D/g, ''); return digits.length >= 8 && digits.length <= 15; }, 'Controlla il numero di telefono.'),
  email: z.string().trim().max(254, 'L’indirizzo e-mail è troppo lungo.')
    .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Controlla il tuo indirizzo e-mail.'),
  jobTitle: z.string().max(100, 'Massimo 100 caratteri.'),
  loanAmount: amount(200000, 'Inserisci un importo compreso tra 1 e 200.000 €.'),
  salaryAmount: amount(1000000, 'Inserisci il tuo reddito netto mensile in euro.'),
  location: choice(locations, 'Seleziona la località.'),
  otherLocation: z.string(),
  salaryMethod: choice(['bank_transfer', 'other'], 'Seleziona il metodo di accredito dello stipendio.'),
  consent: z.boolean().refine(Boolean, 'È necessario prestare il consenso per elaborare la richiesta.'),
}).superRefine((values, context) => {
  if (values.location === 'Muu kunta' && values.otherLocation.trim().length < 2) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['otherLocation'], message: 'Inserisci la tua località.' });
  }
});

type Draft = z.infer<typeof loanDraftSchema>;
type TextFieldName = Exclude<keyof Draft, 'consent'>;
const empty: Draft = {
  loanType: '', employmentType: '', name: '', phone: '', email: '', jobTitle: '',
  loanAmount: '', salaryAmount: '', location: '', otherLocation: '', salaryMethod: '', consent: false,
};

function stableSubmissionKey() {
  const keyName = 'gps-loan-submission-key';
  try {
    const previous = sessionStorage.getItem(keyName);
    if (previous && /^[0-9a-f-]{36}$/i.test(previous)) return previous;
    const next = crypto.randomUUID();
    sessionStorage.setItem(keyName, next);
    return next;
  } catch {
    return crypto.randomUUID();
  }
}

export function LoanRequestForm({ initialValues }: { initialValues?: Pick<Draft, 'name' | 'phone' | 'email'> }) {
  const [, navigate] = useLocation();
  const form = useForm<Draft>({
    resolver: zodResolver(loanDraftSchema),
    defaultValues: { ...empty, ...initialValues },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const [website, setWebsite] = useState('');
  const [submissionKey, setSubmissionKey] = useState(stableSubmissionKey);
  const send = useSendLoanRequest();
  const location = form.watch('location');
  const renewSubmissionKey = useCallback(() => {
    const next = crypto.randomUUID();
    setSubmissionKey(next);
    try { sessionStorage.setItem('gps-loan-submission-key', next); } catch { /* storage may be disabled */ }
  }, []);

  useEffect(() => {
    const subscription = form.watch((_, metadata) => {
      if (metadata.name) renewSubmissionKey();
    });
    return () => subscription.unsubscribe();
  }, [form, renewSubmissionKey]);

  const submit = (draft: Draft) => {
    send.mutate({
      data: {
        loanType: draft.loanType as LoanRequestInput['loanType'],
        employmentType: draft.employmentType as LoanRequestInput['employmentType'],
        name: draft.name.trim(),
        phone: draft.phone.trim(),
        email: draft.email.trim() || undefined,
        jobTitle: draft.jobTitle.trim() || undefined,
        loanAmount: Number(draft.loanAmount),
        salaryAmount: Number(draft.salaryAmount),
        location: draft.location as LoanRequestInput['location'],
        otherLocation: draft.location === 'Muu kunta' ? draft.otherLocation.trim() : undefined,
        salaryMethod: draft.salaryMethod as LoanRequestInput['salaryMethod'],
        consent: true,
        submissionKey,
        website,
      },
    }, {
      onSuccess: () => {
        try { sessionStorage.removeItem('gps-loan-submission-key'); } catch { /* storage may be disabled */ }
        navigate('/thank-you?type=loan');
      },
    });
  };

  return (
    <div className="loan-form-card">
      <header className="loan-form-heading">
        <span className="loan-form-step">Richiesta di prestito <span aria-hidden="true">/</span> 01</span>
        <h2>Inizia qui la tua richiesta.</h2>
        <p className="loan-form-lead">Compila il modulo con calma. Il nostro team esaminerà la tua richiesta.</p>
      </header>
      <Form {...form}>
      <form className="loan-form-fields" onSubmit={form.handleSubmit(submit)} noValidate data-testid="form-loan-request">
      <div className="loan-form-grid">
        <SelectField control={form.control} name="loanType" id="loanType" label="Tipo di prestito" required options={[
          ['personal', 'Prestito personale'], ['business', 'Prestito aziendale'],
        ]} />
        <SelectField control={form.control} name="employmentType" id="employmentType" label="Situazione lavorativa" required options={[
          ['private_sector', 'Settore privato'], ['public_sector', 'Settore pubblico'], ['self_employed', 'Lavoratore autonomo / freelance'],
        ]} />
        <TextField control={form.control} name="name" id="name" label="Nome e cognome" required autoComplete="name" />
        <TextField control={form.control} name="phone" id="phone" label="Numero di telefono" required type="tel" autoComplete="tel" placeholder="+39…" />
        <TextField control={form.control} name="email" id="email" label="Indirizzo e-mail" type="email" autoComplete="email" />
        <TextField control={form.control} name="jobTitle" id="jobTitle" label="Professione o qualifica" autoComplete="organization-title" />
        <TextField control={form.control} name="loanAmount" id="loanAmount" label="Importo richiesto (€)" required type="number" inputMode="numeric" min={1} max={200000} />
        <TextField control={form.control} name="salaryAmount" id="salaryAmount" label="Reddito netto mensile (€)" required type="number" inputMode="numeric" min={1} max={1000000} />
        <SelectField control={form.control} name="location" id="location" label="Località" required options={locations.map((city) => [city, city === 'Muu kunta' ? 'Altra località' : city])} />
        <SelectField control={form.control} name="salaryMethod" id="salaryMethod" label="Metodo di accredito dello stipendio" required options={[
          ['bank_transfer', 'Bonifico bancario'], ['other', 'Altro metodo'],
        ]} />
        {location === 'Muu kunta' && (
          <TextField control={form.control} name="otherLocation" id="otherLocation" label="Altra località" required autoComplete="address-level2" />
        )}
      </div>
      <div className="hp" aria-hidden="true">
        <label>Sito web<input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label>
      </div>
      <div className="loan-privacy-note"><ShieldCheck size={17} aria-hidden="true" /><span>Non inviare codici identificativi personali, credenziali bancarie, password o dati della carta.</span></div>
      <FormField control={form.control} name="consent" render={({ field, fieldState }) => (
        <div>
          <label className="check loan-consent" htmlFor="loan-consent">
            <input id="loan-consent" name={field.name} ref={field.ref} type="checkbox" checked={field.value}
              onBlur={field.onBlur} onChange={(event) => field.onChange(event.target.checked)}
              aria-invalid={fieldState.invalid} data-testid="checkbox-loan-consent" />
            <span>Acconsento al trattamento dei dati forniti nel modulo da parte di Globalpartnersky per gestire la mia richiesta e le comunicazioni nell’area clienti.</span>
          </label>
          {fieldState.error?.message && <small className="err loan-consent-error" role="alert">{fieldState.error.message}</small>}
        </div>
      )} />
      {send.isError && <p className="form-error" role="alert" data-testid="status-loan-error">{errMsg(send.error, 'Invio della richiesta non riuscito. Controlla i dati e riprova.')}</p>}
      <button type="submit" className="button loan-submit" disabled={send.isPending} data-testid="button-submit-loan-request">
        <span aria-live="polite">{send.isPending ? 'Invio in corso…' : 'Invia la richiesta'}</span> {send.isPending ? null : <ArrowRight size={18} aria-hidden="true" />}
        {send.isPending && <Send size={16} aria-hidden="true" />}
      </button>
      <p className="loan-form-disclaimer">L'invio della richiesta non costituisce una decisione sul credito, un'offerta di prestito né un contratto.</p>
      </form>
      </Form>
    </div>
  );
}

function TextField({ control, name, id, label, required = false, type = 'text', autoComplete, placeholder, inputMode, min, max }: {
  control: Control<Draft>; name: TextFieldName; id: string; label: string; required?: boolean; type?: string;
  autoComplete?: string; placeholder?: string; inputMode?: 'numeric'; min?: number; max?: number;
}) {
  return (
    <FormField control={control} name={name} render={({ field, fieldState }) => (
      <label className="f loan-field" htmlFor={`loan-${id}`}>
        <span>{label}{required ? ' *' : ''}</span>
        <input {...field} id={`loan-${id}`} type={type} inputMode={inputMode} min={min} max={max} step={type === 'number' ? 1 : undefined}
          autoComplete={autoComplete} placeholder={placeholder} required={required} aria-invalid={fieldState.invalid} data-testid={`loan-${id}`} />
        {fieldState.error?.message && <small className="err" role="alert">{fieldState.error.message}</small>}
      </label>
    )} />
  );
}

function SelectField({ control, name, id, label, required = false, options }: {
  control: Control<Draft>; name: TextFieldName; id: string; label: string; required?: boolean; options: string[][];
}) {
  return (
    <FormField control={control} name={name} render={({ field, fieldState }) => (
      <label className="f loan-field" htmlFor={`loan-${id}`}>
        <span>{label}{required ? ' *' : ''}</span>
        <select {...field} id={`loan-${id}`} required aria-invalid={fieldState.invalid} data-testid={`loan-${id}`}>
          <option value="">Seleziona…</option>
          {options.map(([optionValue, text]) => <option key={optionValue} value={optionValue}>{text}</option>)}
        </select>
        {fieldState.error?.message && <small className="err" role="alert">{fieldState.error.message}</small>}
      </label>
    )} />
  );
}
