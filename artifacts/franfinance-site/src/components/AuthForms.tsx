import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import { getGetMeQueryKey, type Profile } from '@workspace/api-client-react';
import { errMsg } from '@/lib/format';
import { Brand } from '@/components/Layout';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

type Mode = 'in' | 'up';

function destination(defaultPath: string) {
  const raw = new URLSearchParams(window.location.search).get('redirect_url');
  if (!raw) return defaultPath;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return defaultPath;
    const path = url.pathname.startsWith(basePath) ? url.pathname.slice(basePath.length) || '/' : url.pathname;
    return `${path}${url.search}${url.hash}`;
  } catch {
    return defaultPath;
  }
}

export function AuthForm({ mode }: { mode: Mode }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const signingUp = mode === 'up';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch(`${basePath}/api/auth/${signingUp ? 'signup' : 'login'}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...(signingUp ? { name } : {}), email, password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Accesso non riuscito. Riprova.");
      queryClient.clear();
      queryClient.setQueryData(getGetMeQueryKey(), payload as Profile);
      navigate(destination('/espace-client'));
    } catch (cause) {
      setError(errMsg(cause, "Accesso non riuscito. Riprova."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Area clienti sicura</span>
          <h1>{signingUp ? <>Prepara la tua richiesta,<em>con i tuoi tempi</em>.</> : <>Ritrova<em>le tue richieste</em>.</>}</h1>
          <ul className="auth-points">
            <li>Bozza salvata e modificabile fino all'invio</li>
            <li>Allegati caricati in un'area privata</li>
            <li>Comunicazioni scritte con il team che segue la tua richiesta</li>
          </ul>
        </div>
        <p className="auth-fine">Una richiesta esaminata non è un'offerta né un contratto di credito. Il credito comporta un impegno e deve essere rimborsato.</p>
      </aside>
      <div className="auth-main">
        <form className="auth-card" onSubmit={submit} noValidate>
          <span className="auth-card-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
          <span className="eyebrow red">Area clienti Globalpartnersky</span>
          <h2>{signingUp ? "Crea il tuo account" : "Bentornato"}</h2>
          <p className="auth-intro">{signingUp ? "Un account per preparare e seguire la tua richiesta." : "Accedi per consultare le tue richieste e i tuoi messaggi."}</p>
          {signingUp && (
            <label className="auth-field">
              <span>Nome e cognome</span>
              <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={120} required />
            </label>
          )}
          <label className="auth-field">
            <span>Indirizzo e-mail</span>
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input type="password" autoComplete={signingUp ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={signingUp ? 8 : 1} maxLength={128} required />
            {signingUp && <small>Almeno 8 caratteri, con almeno una lettera e un numero.</small>}
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-red auth-submit" type="submit" disabled={busy}>
            {busy ? "Attendi…" : signingUp ? "Crea il mio account" : "Accedi"} <ArrowRight size={17} aria-hidden="true" />
          </button>
          <p className="auth-switch">
            {signingUp ? "Hai già un account?" : "Non hai un account?"}{' '}
            <Link href={signingUp ? '/sign-in' : '/sign-up'}>{signingUp ? "Accedi" : "Crea un account"}</Link>
          </p>
          <p className="auth-privacy"><ShieldCheck size={16} aria-hidden="true" /> Le tue credenziali sono protette. Durante la registrazione non viene inviato alcun codice di verifica.</p>
          {signingUp && <p className="auth-recovery">Poiché non è prevista la verifica dell'e-mail, l'indirizzo inserito non verrà controllato. Usa un indirizzo a cui hai accesso.</p>}
          {!signingUp && (
            <p className="auth-legacy">Avevi già un account?<Link href="/migration-compte">Migra il tuo account e conserva le richieste</Link></p>
          )}
          {!signingUp && <p className="auth-recovery">Hai dimenticato la password? Contatta il team Globalpartnersky per recuperare l'accesso.</p>}
        </form>
      </div>
    </div>
  );
}

export function PasswordUpgradeForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch(`${basePath}/api/auth/upgrade`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Migrazione non riuscita. Riprova.");
      queryClient.clear();
      queryClient.setQueryData(getGetMeQueryKey(), payload as Profile);
      navigate(payload.role === 'client' ? '/espace-client' : '/equipe');
    } catch (cause) {
      setError(errMsg(cause, "Migrazione non riuscita. Riprova."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <span className="auth-card-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
      <span className="eyebrow red">Migrazione sicura</span>
      <h2>Conserva le tue richieste</h2>
      <p className="auth-intro">Il tuo vecchio account è collegato. Scegli una password Globalpartnersky: il profilo, il ruolo nel team e le richieste associate resteranno invariati.</p>
      <label className="auth-field">
        <span>Nuova password</span>
        <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={128} required />
        <small>Almeno 8 caratteri, con almeno una lettera e un numero.</small>
      </label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="button button-red auth-submit" type="submit" disabled={busy}>
        {busy ? "Migrazione in corso…" : "Attiva il mio account Globalpartnersky"} <ArrowRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
