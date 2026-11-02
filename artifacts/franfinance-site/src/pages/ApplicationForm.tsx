import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, Save, Send, Trash2, AlertTriangle, Loader2, Info } from 'lucide-react';
import {
  useCreateApplication, useUpdateApplication, useDeleteApplication, useSubmitApplication, useGetApplication,
  getGetApplicationQueryKey, getListApplicationsQueryKey, type ApplicationInput, type Application,
} from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { Field } from '@/components/InquiryForm';
import { Skel, ErrorState } from '@/components/States';
import { credits } from '@/data';
import { computeLoan } from '@/pages/Simulation';
import { eur, errMsg } from '@/lib/format';
import { useMeta } from '@/lib/meta';

const PRODUCTS = [...credits.map((c) => c.label), 'Luottojen yhdistäminen', 'Muu hanke'];
const EMPLOYMENT = ['Vakituinen palkkatyö', 'Määräaikainen tai vuokratyö', 'Julkisen sektorin työntekijä', 'Yrittäjä tai ammatinharjoittaja', 'Eläkeläinen', 'Opiskelija tai oppisopimusopiskelija', 'Ei työssä', 'Muu tilanne'];
const HOUSING = ['Asunnonomistaja, ei asuntolainaa', 'Asunnonomistaja, asuntolaina', 'Vuokralainen', 'Asuu maksutta toisen luona', 'Työsuhdeasunto'];
const STEPS = ['Hankkeesi', 'Sinä', 'Budjettisi', 'Tarkista ja lähetä'];

type Form = { product: string; amount: string; months: string; firstName: string; lastName: string; phone: string; income: string; charges: string; employment: string; housing: string };
const blank: Form = { product: '', amount: '', months: '', firstName: '', lastName: '', phone: '', income: '', charges: '', employment: '', housing: '' };
type Errs = Partial<Record<keyof Form, string>>;

const toForm = (a: Application): Form => ({
  product: a.product, amount: String(a.amount), months: a.months == null ? '' : String(a.months), firstName: a.firstName, lastName: a.lastName ?? '', phone: a.phone,
  income: String(a.income), charges: a.charges == null ? '' : String(a.charges), employment: a.employment, housing: a.housing ?? '',
});
const toInput = (f: Form): ApplicationInput => ({
  product: f.product, amount: Number(f.amount), months: Number(f.months), firstName: f.firstName.trim(), lastName: f.lastName.trim(),
  phone: f.phone.trim(), income: Number(f.income), charges: Number(f.charges), employment: f.employment, housing: f.housing,
});
const intIn = (v: string, lo: number, hi: number) => /^\d+$/.test(v.trim()) && Number(v) >= lo && Number(v) <= hi;

function validate(f: Form, step: number): Errs {
  const e: Errs = {};
  if (step === 0) {
    if (!f.product) e.product = 'Valitse hankkeen tyyppi.';
    if (!intIn(f.amount, 100, 200000)) e.amount = 'Anna kokonaislukuna summa väliltä 100–200 000 €.';
    if (!intIn(f.months, 3, 120)) e.months = 'Anna kokonaisina kuukausina kesto väliltä 3–120.';
  }
  if (step === 1) {
    if (!f.firstName.trim()) e.firstName = 'Anna etunimesi.';
    else if (f.firstName.length > 80) e.firstName = 'Enintään 80 merkkiä.';
    if (!f.lastName.trim()) e.lastName = 'Anna sukunimesi.';
    else if (f.lastName.length > 80) e.lastName = 'Enintään 80 merkkiä.';
    const p = f.phone.trim();
    if (p.length < 8 || p.length > 25 || !/^[+\d][\d\s.-]+$/.test(p)) e.phone = 'Anna kelvollinen puhelinnumero (8–25 merkkiä).';
  }
  if (step === 2) {
    if (!intIn(f.income, 0, 1000000)) e.income = 'Anna kokonaislukuna summa väliltä 0–1 000 000 €.';
    if (!intIn(f.charges, 0, 1000000)) e.charges = 'Anna kokonaislukuna summa väliltä 0–1 000 000 €.';
    if (!f.employment) e.employment = 'Valitse työtilanteesi.';
    if (!f.housing) e.housing = 'Valitse asumismuotosi.';
  }
  return e;
}
const allValid = (f: Form) => [0, 1, 2].every((s) => Object.keys(validate(f, s)).length === 0);

export default function ApplicationForm() {
  useMeta('Valmistele luottohakemuksesi — Globalpartnersky');
  return (
    <Protected gateTitle="Kirjaudu sisään valmistellaksesi hakemuksesi" gateText="Hakemuksesi tallennetaan suojattuun asiakastilaasi. Voit keskeyttää sen, jatkaa myöhemmin ja seurata käsittelyä. Kirjautumisen jälkeen palaat suoraan tähän näkymään.">
      {() => <Wizard />}
    </Protected>
  );
}

function Wizard() {
  const search = useSearch();
  const [, nav] = useLocation();
  const sp = new URLSearchParams(search);
  const editParam = sp.get('edit');
  const produitParam = sp.get('produit');
  const qc = useQueryClient();

  const [appId, setAppId] = useState<string | null>(editParam);
  const [f, setF] = useState<Form>(() => {
    const fromSlug = credits.find((c) => c.slug === produitParam)?.label;
    const p = fromSlug ?? (produitParam && PRODUCTS.includes(produitParam) ? produitParam : '');
    return { ...blank, product: p };
  });
  const [step, setStep] = useState(0);
  const [errs, setErrs] = useState<Errs>({});
  const [consent, setConsent] = useState(false);
  const [consentErr, setConsentErr] = useState('');
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const lastSaved = useRef<string>('');
  const saving = useRef(false);
  const initFor = useRef<string | null>(null);

  const existing = useGetApplication(editParam ?? '', { query: { enabled: !!editParam, queryKey: getGetApplicationQueryKey(editParam ?? '') } });
  useEffect(() => {
    const a = existing.data?.application;
    if (a && initFor.current !== a.id) {
      initFor.current = a.id;
      const nf = toForm(a);
      setF(nf);
      setAppId(a.id);
      lastSaved.current = JSON.stringify(toInput(nf));
      setStep(sp.get('etape') === 'envoi' ? 3 : 0);
    }
  }, [existing.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const create = useCreateApplication();
  const update = useUpdateApplication();
  const del = useDeleteApplication();
  const submit = useSubmitApplication();
  const pending = create.isPending || update.isPending || submit.isPending;
  const saveError = create.error ?? update.error;

  const dirty = JSON.stringify(toInput(f)) !== lastSaved.current;
  const set = (k: keyof Form) => (v: string) => { setF((p) => ({ ...p, [k]: v })); setErrs((e) => ({ ...e, [k]: undefined })); };

  const refreshLists = (id: string) => {
    qc.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetApplicationQueryKey(id) });
  };

  const persist = async (): Promise<string | null> => {
    if (saving.current) return null;
    if (!allValid(f)) return null;
    const data = toInput(f);
    const snapshot = JSON.stringify(data);
    saving.current = true;
    try {
      if (appId) {
        if (snapshot !== lastSaved.current) await update.mutateAsync({ id: appId, data });
        lastSaved.current = snapshot;
        setSavedAt(new Date());
        refreshLists(appId);
        return appId;
      }
      const created = await create.mutateAsync({ data });
      setAppId(created.id);
      initFor.current = created.id;
      lastSaved.current = snapshot;
      setSavedAt(new Date());
      refreshLists(created.id);
      nav(`/demande-credit?edit=${created.id}`, { replace: true });
      return created.id;
    } catch {
      return null;
    } finally {
      saving.current = false;
    }
  };

  const next = async () => {
    const e = validate(f, step);
    setErrs(e);
    if (Object.keys(e).length) { document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return; }
    if (step === 2) { const id = await persist(); if (!id) return; }
    setStep((s) => Math.min(3, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveDraft = async () => {
    for (const s of [0, 1, 2]) {
      const e = validate(f, s);
      if (Object.keys(e).length) { setStep(s); setErrs(e); return; }
    }
    await persist();
  };

  const send = async () => {
    if (!consent) { setConsentErr('Vahvista rastittamalla, että tiedot ovat oikein ja haluat lähettää hakemuksen.'); return; }
    const id = await persist();
    if (!id) return;
    submit.mutate({ id, data: { consent: true } }, {
      onSuccess: () => { refreshLists(id); nav(`/espace-client/dossiers/${id}?envoye=1`); },
    });
  };

  const remove = () => {
    if (!appId) return;
    del.mutate({ id: appId }, { onSuccess: () => { qc.invalidateQueries({ queryKey: getListApplicationsQueryKey() }); nav('/espace-client'); } });
  };

  const est = useMemo(() => {
    if (!intIn(f.amount, 100, 200000) || !intIn(f.months, 3, 120)) return null;
    return computeLoan(Number(f.amount), Number(f.months), 5.9);
  }, [f.amount, f.months]);
  const ratio = intIn(f.income, 1, 1000000) && intIn(f.charges, 0, 1000000) ? Number(f.charges) / Number(f.income) : null;

  if (editParam && existing.isLoading) return <section className="section"><div className="container"><Skel lines={6} tall /></div></section>;
  if (editParam && existing.isError) return <section className="section"><div className="container narrow"><ErrorState error={existing.error} onRetry={() => existing.refetch()} title="Luonnokseen ei pääse" /></div></section>;
  const status = existing.data?.application.status;
  if (status && status !== 'draft' && initFor.current === editParam) {
    return (
      <section className="section gate"><div className="container narrow gate-card">
        <h1>Tämä hakemus on jo lähetetty.</h1>
        <p>Et voi enää muokata sitä. Seuraa käsittelyä ja viesti tiimin kanssa hakemuksesi kautta.</p>
        <Link href={`/espace-client/dossiers/${editParam}`} className="button button-red">Näytä hakemukseni</Link>
      </div></section>
    );
  }

  return (
    <section className="section wizard-section">
      <div className="container wizard">
        <div className="wiz-main">
          <Link href="/espace-client" className="back-link"><ArrowLeft size={15} /> Oma tilini</Link>
          <span className="eyebrow red">{appId ? `Luonnos ${existing.data?.application.reference ?? ''}` : 'Uusi hakemus'}</span>
          <h1 className="wiz-title">Valmistele luottohakemuksesi</h1>
          <ol className="stepper" aria-label="Vaiheet">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'is-on' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
                <button type="button" disabled={i > step || pending} onClick={() => setStep(i)} data-testid={`button-step-${i}`}>
                  <span className="step-n">{i < step ? <Check size={14} /> : i + 1}</span><span className="step-l">{s}</span>
                </button>
              </li>
            ))}
          </ol>

          <form className="form-card" noValidate onSubmit={(e) => { e.preventDefault(); if (step < 3) next(); else send(); }}>
            {step === 0 && (
              <fieldset>
                <legend>Hankkeesi</legend>
                <fieldset className="radio-tiles">
                  <legend className="sr">Type de projet</legend>
                  {(f.product && !PRODUCTS.includes(f.product) ? [f.product, ...PRODUCTS] : PRODUCTS).map((p) => (
                    <label key={p} className={`tile${f.product === p ? ' is-on' : ''}`}>
                      <input type="radio" name="product" value={p} checked={f.product === p} onChange={() => set('product')(p)} data-testid={`radio-product-${p}`} />
                      <span>{p}</span>
                    </label>
                  ))}
                </fieldset>
                {errs.product && <small className="err" role="alert">{errs.product}</small>}
                <div className="form-row">
                  <Field id="amount" label="Haettava summa (€)" inputMode="numeric" value={f.amount} onChange={set('amount')} error={errs.amount} hint="100–200 000 €, ilman senttejä." />
                  <Field id="months" label="Takaisinmaksuaika (kuukautta)" inputMode="numeric" value={f.months} onChange={set('months')} error={errs.months} hint="3–120 kuukautta." />
                </div>
              </fieldset>
            )}
            {step === 1 && (
              <fieldset>
                <legend>Sinä</legend>
                <div className="form-row">
                  <Field id="firstName" label="Etunimi" value={f.firstName} onChange={set('firstName')} error={errs.firstName} autoComplete="given-name" />
                  <Field id="lastName" label="Sukunimi" value={f.lastName} onChange={set('lastName')} error={errs.lastName} autoComplete="family-name" />
                </div>
                <Field id="phone" label="Puhelinnumero" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} error={errs.phone} autoComplete="tel" hint="Tiimi käyttää numeroa vain hakemuksesi käsittelyyn." />
              </fieldset>
            )}
            {step === 2 && (
              <fieldset>
                <legend>Kuukausibudjettisi</legend>
                <div className="form-row">
                  <Field id="income" label="Kotitalouden nettotulot kuukaudessa (€)" inputMode="numeric" value={f.income} onChange={set('income')} error={errs.income} />
                  <Field id="charges" label="Kuukausittaiset menot (€)" inputMode="numeric" value={f.charges} onChange={set('charges')} error={errs.charges} hint="Vuokra, nykyiset lainat, elatusmaksut…" />
                </div>
                <div className="form-row">
                  <Select id="employment" label="Situation professionnelle" value={f.employment} options={EMPLOYMENT} onChange={set('employment')} error={errs.employment} />
                  <Select id="housing" label="Asumismuoto" value={f.housing} options={HOUSING} onChange={set('housing')} error={errs.housing} />
                </div>
                <p className="fine"><Info size={13} /> Emme pyydä pankkitilitietoja tai tunnuksia. Lähettämisen jälkeen voimme pyytää sinulta tositteita.</p>
              </fieldset>
            )}
            {step === 3 && (
              <div className="review">
                <h2>Tarkista ennen lähettämistä</h2>
                <dl className="review-grid" data-testid="review-summary">
                  <Rv l="Projet" v={f.product} s={0} go={setStep} />
                  <Rv l="Summa" v={eur.format(Number(f.amount))} s={0} go={setStep} />
                  <Rv l="Kesto" v={`${f.months} kuukautta`} s={0} go={setStep} />
                  <Rv l="Nimi" v={`${f.firstName} ${f.lastName}`} s={1} go={setStep} />
                  <Rv l="Puhelinnumero" v={f.phone} s={1} go={setStep} />
                  <Rv l="Tulot / menot" v={`${eur.format(Number(f.income))} / ${eur.format(Number(f.charges))}`} s={2} go={setStep} />
                  <Rv l="Työtilanne" v={f.employment} s={2} go={setStep} />
                  <Rv l="Asuminen" v={f.housing} s={2} go={setStep} />
                </dl>
                <div className="notice warn">
                  <AlertTriangle size={20} aria-hidden="true" />
                  <p>Hakemus toimitetaan Globalpartnerskyn tiimille arvioitavaksi. <b>Tämä ei ole luottotarjous eikä sinun tai meidän rahoitussitoumuksemme.</b> Arvioinnin jälkeen ei makseta mitään summaa ilman erillistä luottosopimusta, jonka on allekirjoittanut valtuutettu luotonantaja.</p>
                </div>
                <label className="check">
                  <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setConsentErr(''); }} data-testid="checkbox-submit-consent" />
                  <span>Vakuutan, että nämä tiedot ovat oikein, ja hyväksyn niiden käsittelyn Globalpartnerskyn tiimissä. Ymmärrän, ettei hakemuksen lähettäminen ole luottotarjous.</span>
                </label>
                {consentErr && <small className="err" role="alert">{consentErr}</small>}
                {submit.isError && <p className="form-error" role="alert">{errMsg(submit.error, 'Lähettäminen epäonnistui. Luonnoksesi on tallessa.')}</p>}
              </div>
            )}

            {saveError && <p className="form-error" role="alert">{errMsg(saveError, 'Tallennus epäonnistui. Tietosi näkyvät edelleen näytöllä. Yritä uudelleen.')}</p>}

            <div className="wiz-actions">
              {step > 0 && <button type="button" className="btn-line" onClick={() => setStep(step - 1)} disabled={pending} data-testid="button-prev-step"><ArrowLeft size={15} /> Takaisin</button>}
              <span className="grow" />
              {step < 3 && appId && <button type="button" className="btn-line" onClick={saveDraft} disabled={pending || !dirty} data-testid="button-save-draft"><Save size={15} /> Tallenna</button>}
              {step < 3
                ? <button type="submit" className="button button-red" disabled={pending} data-testid="button-next-step">{pending ? <Loader2 size={16} className="spin" /> : null}{step === 2 ? (appId ? 'Tallenna ja tarkista' : 'Tallenna luonnos') : 'Jatka'} <ArrowRight size={16} /></button>
                : <button type="submit" className="button button-red" disabled={pending} data-testid="button-submit-application">{pending ? <Loader2 size={16} className="spin" /> : <Send size={16} />} Lähetä hakemus</button>}
            </div>
            <p className="save-state" aria-live="polite" data-testid="text-save-state">
              {pending ? 'Tallennetaan…' : savedAt ? `Luonnos tallennettu klo ${savedAt.toLocaleTimeString('fi-FI', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}${dirty ? ' · tallentamattomia muutoksia' : ''}` : appId ? (dirty ? 'Tallentamattomia muutoksia' : 'Luonnos ajan tasalla') : 'Luonnos luodaan asiakastilillesi budjettivaiheen lopussa.'}
            </p>
          </form>

          {appId && (
            <div className="danger-zone">
              {confirmDel ? (
                <>
                  <span>Poistetaanko tämä luonnos pysyvästi?</span>
                  <button type="button" className="btn-danger" onClick={remove} disabled={del.isPending} data-testid="button-confirm-delete-draft">{del.isPending ? 'Poistetaan…' : 'Kyllä, poista'}</button>
                  <button type="button" className="btn-line" onClick={() => setConfirmDel(false)}>Peruuta</button>
                </>
              ) : <button type="button" className="link-danger" onClick={() => setConfirmDel(true)} data-testid="button-delete-draft"><Trash2 size={14} /> Poista luonnos</button>}
              {del.isError && <p className="form-error">{errMsg(del.error)}</p>}
            </div>
          )}
        </div>

        <aside className="wiz-aside">
          <div className="side-card navy-card sticky">
            <span className="res-label">Suuntaa antava arvio</span>
            {est ? (
              <>
                <strong className="res-mid" data-testid="text-estimate">{eur.format(est.monthly)}<small> /kk</small></strong>
                <p>Esimerkkilaskelma: {eur.format(Number(f.amount))} / {f.months} kuukautta, havainnollistava korko 5,9 %. Suuntaa antava arvio, ei tarjous.</p>
              </>
            ) : <p>Anna summa ja takaisinmaksuaika nähdäksesi kuukausierän suuntaa antavan arvion.</p>}
            {ratio !== null && (
              <div className="ratio">
              <span>Menot / nykyiset tulot</span>
                <div className="ratio-bar"><span style={{ transform: `scaleX(${Math.min(1, ratio)})` }} /></div>
                <b>{(ratio * 100).toFixed(1).replace('.', ',')} %</b>
              </div>
            )}
            <p className="fine light">Luotto on maksettava takaisin. Arvioi maksukykysi ennen luottosopimuksen tekemistä.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Rv({ l, v, s, go }: { l: string; v: string; s: number; go: (n: number) => void }) {
  return <div><dt>{l}</dt><dd>{v}</dd><button type="button" className="rv-edit" onClick={() => go(s)} aria-label={`Muokkaa: ${l}`}>Muokkaa</button></div>;
}

function Select({ id, label, value, options, onChange, error }: { id: string; label: string; value: string; options: string[]; onChange: (v: string) => void; error?: string }) {
  return (
    <label className="f" htmlFor={`f-${id}`}>
      <span>{label}</span>
      <select id={`f-${id}`} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} data-testid={`select-${id}`}>
        <option value="">Valitse…</option>
        {(value && !options.includes(value) ? [value, ...options] : options).map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <small className="err">{error}</small>}
    </label>
  );
}
