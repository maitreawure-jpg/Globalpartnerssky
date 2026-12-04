import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link, useSearch } from 'wouter';
import { getGetMeQueryKey, useUpdateMyProfile, type Profile } from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { LoanRequestForm } from '@/components/LoanRequestForm';
import { errMsg } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function PublicApply() {
  const search = useSearch();
  const product = new URLSearchParams(search).get('produit');
  useMeta('Fai una richiesta — Globalpartnersky', 'Accedi, completa i tuoi recapiti e invia la richiesta in modo sicuro dalla tua area clienti.');

  return (
    <Protected
      gateTitle="Accedi prima di iniziare la richiesta"
      gateText="La richiesta verrà salvata nella tua area clienti protetta. Accedi o crea un account per continuare."
    >
      {(me) => <ApplyFlow me={me} product={product} />}
    </Protected>
  );
}

function ApplyFlow({ me, product }: { me: Profile; product: string | null }) {
  const [stage, setStage] = useState<1 | 2>(1);
  const [name, setName] = useState(me.name);
  const [phone, setPhone] = useState(me.phone ?? '');
  const [error, setError] = useState('');
  const update = useUpdateMyProfile();
  const queryClient = useQueryClient();

  const continueToApplication = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (name.trim().length < 2) { setError('Ilmoita koko nimesi.'); return; }
    if (!/^[+\d(). -]{8,25}$/.test(phone.trim()) || phone.replace(/\D/g, '').length < 8) {
      setError('Tarkista puhelinnumerosi.');
      return;
    }
    update.mutate({ data: { name: name.trim(), phone: phone.trim() } }, {
      onSuccess: (profile) => {
        queryClient.setQueryData(getGetMeQueryKey(), profile);
        setStage(2);
      },
      onError: (cause) => setError(errMsg(cause, 'Salvataggio dei recapiti non riuscito. Riprova.')),
    });
  };

  return (
    <>
      <section className="page-hero loan-page-hero" aria-labelledby="apply-title">
        <div className="container">
          <span className="eyebrow">Fai una richiesta</span>
          <h1 id="apply-title">Invia la tua richiesta di prestito.</h1>
          <p>
            Inserisci prima i tuoi recapiti e poi continua con la richiesta
            {product ? ` (${product})` : ''}.
            La richiesta sarà salvata nell'area clienti per essere esaminata dal team.
          </p>
        </div>
      </section>
      <section className="section loan-application-section">
        <div className="container two-col">
          <div className="loan-form-column">
            {stage === 1 ? (
              <div className="loan-form-card">
                <header className="loan-form-heading">
                  <span className="loan-form-step">Recapiti <span aria-hidden="true">/</span> 01</span>
                  <h2>Verifica i tuoi recapiti.</h2>
                  <p className="loan-form-lead">Queste informazioni saranno associate al tuo account e alla richiesta.</p>
                </header>
                <form className="loan-form-fields" onSubmit={continueToApplication} noValidate>
                  <div className="loan-form-grid">
                    <label className="f loan-field" htmlFor="profile-name">
                      <span>Nome e cognome *</span>
                      <input id="profile-name" autoComplete="name" value={name} maxLength={120} required
                        onChange={(event) => setName(event.target.value)} />
                    </label>
                    <label className="f loan-field" htmlFor="profile-phone">
                      <span>Numero di telefono *</span>
                      <input id="profile-phone" type="tel" autoComplete="tel" placeholder="+39…" value={phone} maxLength={25} required
                        onChange={(event) => setPhone(event.target.value)} />
                    </label>
                  </div>
                  <p className="loan-privacy-note"><ShieldCheck size={17} aria-hidden="true" /><span>E-mail del tuo account: {me.email}. Non inserire codici identificativi personali, credenziali bancarie o password.</span></p>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button type="submit" className="button loan-submit" disabled={update.isPending}>
                    {update.isPending ? 'Salvataggio…' : 'Continua con la richiesta'} {!update.isPending && <ArrowRight size={18} aria-hidden="true" />}
                  </button>
                </form>
              </div>
            ) : (
              <LoanRequestForm initialValues={{ name, phone, email: me.email }} />
            )}
          </div>
          <aside className="side-stack loan-aside" aria-label="Informazioni sulla richiesta">
            <div className="side-card navy-card">
              <h3><ShieldCheck size={17} aria-hidden="true" /> Trattamento dei dati</h3>
              <p>La richiesta viene salvata nell'area clienti ed esaminata dal team autorizzato. Non inserire codici identificativi personali, credenziali bancarie o dati della carta.</p>
            </div>
            <div className="side-card">
              <h3>Vuoi leggere prima le istruzioni?</h3>
              <p>Scopri le fasi della richiesta e quali informazioni preparare.</p>
              <Link href="/how-to-apply" className="side-link dark">Come fare richiesta<ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
