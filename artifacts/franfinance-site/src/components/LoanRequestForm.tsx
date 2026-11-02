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
  loanType: choice(['personal', 'business'], 'Valitse lainatyyppi.'),
  employmentType: choice(['private_sector', 'public_sector', 'self_employed'], 'Valitse työtilanteesi.'),
  name: z.string().trim().min(2, 'Anna nimesi.').max(120, 'Nimi on liian pitkä.'),
  phone: z.string().trim()
    .regex(/^[+\d(). -]{8,25}$/, 'Tarkista puhelinnumerosi.')
    .refine((value) => { const digits = value.replace(/\D/g, ''); return digits.length >= 8 && digits.length <= 15; }, 'Tarkista puhelinnumerosi.'),
  email: z.string().trim().max(254, 'Sähköpostiosoite on liian pitkä.')
    .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Tarkista sähköpostiosoitteesi.'),
  jobTitle: z.string().max(100, 'Enintään 100 merkkiä.'),
  loanAmount: amount(200000, 'Anna summa väliltä 1–200 000 €.'),
  salaryAmount: amount(1000000, 'Anna kuukausittainen nettotulosi euroina.'),
  location: choice(locations, 'Valitse paikkakunta.'),
  otherLocation: z.string(),
  salaryMethod: choice(['bank_transfer', 'other'], 'Valitse palkanmaksutapa.'),
  consent: z.boolean().refine(Boolean, 'Hyväksyntä vaaditaan hakemuksen käsittelyyn.'),
}).superRefine((values, context) => {
  if (values.location === 'Muu kunta' && values.otherLocation.trim().length < 2) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['otherLocation'], message: 'Ilmoita paikkakuntasi.' });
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
        <span className="loan-form-step">Lainapyyntö <span aria-hidden="true">/</span> 01</span>
        <h2>Hakemuksesi alkaa tästä.</h2>
        <p className="loan-form-lead">Täytä hakemus rauhassa. Tiimimme käsittelee pyyntösi.</p>
      </header>
      <Form {...form}>
      <form className="loan-form-fields" onSubmit={form.handleSubmit(submit)} noValidate data-testid="form-loan-request">
      <div className="loan-form-grid">
        <SelectField control={form.control} name="loanType" id="loanType" label="Lainatyyppi" required options={[
          ['personal', 'Henkilökohtainen laina'], ['business', 'Yrityslaina'],
        ]} />
        <SelectField control={form.control} name="employmentType" id="employmentType" label="Työtilanne" required options={[
          ['private_sector', 'Yksityinen sektori'], ['public_sector', 'Julkinen sektori'], ['self_employed', 'Yrittäjä / freelancer'],
        ]} />
        <TextField control={form.control} name="name" id="name" label="Nimi" required autoComplete="name" />
        <TextField control={form.control} name="phone" id="phone" label="Puhelinnumero" required type="tel" autoComplete="tel" placeholder="+358…" />
        <TextField control={form.control} name="email" id="email" label="Sähköpostiosoite" type="email" autoComplete="email" />
        <TextField control={form.control} name="jobTitle" id="jobTitle" label="Ammatti tai tehtävänimike" autoComplete="organization-title" />
        <TextField control={form.control} name="loanAmount" id="loanAmount" label="Haettava summa (€)" required type="number" inputMode="numeric" min={1} max={200000} />
        <TextField control={form.control} name="salaryAmount" id="salaryAmount" label="Nettotulot kuukaudessa (€)" required type="number" inputMode="numeric" min={1} max={1000000} />
        <SelectField control={form.control} name="location" id="location" label="Paikkakunta" required options={locations.map((city) => [city, city])} />
        <SelectField control={form.control} name="salaryMethod" id="salaryMethod" label="Palkanmaksutapa" required options={[
          ['bank_transfer', 'Pankkisiirto'], ['other', 'Muu maksutapa'],
        ]} />
        {location === 'Muu kunta' && (
          <TextField control={form.control} name="otherLocation" id="otherLocation" label="Kunta Suomessa" required autoComplete="address-level2" />
        )}
      </div>
      <div className="hp" aria-hidden="true">
        <label>Verkkosivusto<input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label>
      </div>
      <div className="loan-privacy-note"><ShieldCheck size={17} aria-hidden="true" /><span>Älä lähetä henkilötunnusta, pankkitunnuksia, salasanoja tai korttitietoja.</span></div>
      <FormField control={form.control} name="consent" render={({ field, fieldState }) => (
        <div>
          <label className="check loan-consent" htmlFor="loan-consent">
            <input id="loan-consent" name={field.name} ref={field.ref} type="checkbox" checked={field.value}
              onBlur={field.onBlur} onChange={(event) => field.onChange(event.target.checked)}
              aria-invalid={fieldState.invalid} data-testid="checkbox-loan-consent" />
            <span>Hyväksyn, että Globalpartnersky käsittelee lomakkeella antamiani tietoja hakemukseni käsittelyä ja asiakastilini viestintää varten.</span>
          </label>
          {fieldState.error?.message && <small className="err loan-consent-error" role="alert">{fieldState.error.message}</small>}
        </div>
      )} />
      {send.isError && <p className="form-error" role="alert" data-testid="status-loan-error">{errMsg(send.error, 'Hakemuksen lähetys epäonnistui. Tarkista tiedot ja yritä uudelleen.')}</p>}
      <button type="submit" className="button loan-submit" disabled={send.isPending} data-testid="button-submit-loan-request">
        <span aria-live="polite">{send.isPending ? 'Lähetetään…' : 'Lähetä hakemus'}</span> {send.isPending ? null : <ArrowRight size={18} aria-hidden="true" />}
        {send.isPending && <Send size={16} aria-hidden="true" />}
      </button>
      <p className="loan-form-disclaimer">Hakemuksen lähettäminen ei ole luottopäätös, lainatarjous eikä sopimus.</p>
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
          <option value="">Valitse…</option>
          {options.map(([optionValue, text]) => <option key={optionValue} value={optionValue}>{text}</option>)}
        </select>
        {fieldState.error?.message && <small className="err" role="alert">{fieldState.error.message}</small>}
      </label>
    )} />
  );
}
