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
      if (!response.ok) throw new Error(payload.error || "Kirjautuminen epäonnistui. Yritä uudelleen.");
      queryClient.clear();
      queryClient.setQueryData(getGetMeQueryKey(), payload as Profile);
      navigate(destination('/espace-client'));
    } catch (cause) {
      setError(errMsg(cause, "Kirjautuminen epäonnistui. Yritä uudelleen."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Suojattu asiakastila</span>
          <h1>{signingUp ? <>Valmistele hakemuksesi,<em>omaan tahtiisi</em>.</> : <>Löydä<em>hakemuksesi</em>.</>}</h1>
          <ul className="auth-points">
            <li>Luonnos tallennettu, muokattavissa lähetykseen asti</li>
            <li>Liitteet ladattu yksityiseen tilaan</li>
            <li>Kirjallinen viestintä hakemustasi käsittelevän tiimin kanssa</li>
          </ul>
        </div>
        <p className="auth-fine">Käsitelty hakemus ei ole rahoitustarjous eikä lainasopimus. Luotto sitouttaa sinut ja se on maksettava takaisin.</p>
      </aside>
      <div className="auth-main">
        <form className="auth-card" onSubmit={submit} noValidate>
          <span className="auth-card-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
          <span className="eyebrow red">Globalpartnersky-asiakastila</span>
          <h2>{signingUp ? "Luo tilini" : "Tervetuloa takaisin"}</h2>
          <p className="auth-intro">{signingUp ? "Tili hakemuksesi valmistelua ja seurantaa varten." : "Kirjaudu sisään löytääksesi hakemuksesi ja viestisi."}</p>
          {signingUp && (
            <label className="auth-field">
              <span>Koko nimi</span>
              <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={120} required />
            </label>
          )}
          <label className="auth-field">
            <span>Sähköpostiosoite</span>
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
          </label>
          <label className="auth-field">
            <span>Salasana</span>
            <input type="password" autoComplete={signingUp ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={signingUp ? 8 : 1} maxLength={128} required />
            {signingUp && <small>Vähintään 8 merkkiä, sisältäen vähintään yhden kirjaimen ja numeron.</small>}
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-red auth-submit" type="submit" disabled={busy}>
            {busy ? "Odota hetki…" : signingUp ? "Luo tilini" : "Kirjaudu sisään"} <ArrowRight size={17} aria-hidden="true" />
          </button>
          <p className="auth-switch">
            {signingUp ? "Onko sinulla jo tili?" : "Eikö sinulla ole tiliä?"}{' '}
            <Link href={signingUp ? '/sign-in' : '/sign-up'}>{signingUp ? "Kirjaudu sisään" : "Luo tili"}</Link>
          </p>
          <p className="auth-privacy"><ShieldCheck size={16} aria-hidden="true" /> Tunnuksesi on suojattu. Rekisteröitymisen yhteydessä ei lähetetä vahvistuskoodia.</p>
          {signingUp && <p className="auth-recovery">Koska sähköpostivahvistusta ei ole, syötettyä osoitetta ei tarkisteta. Käytä osoitetta, joka on hallinnassasi.</p>}
          {!signingUp && (
            <p className="auth-legacy">Oliko sinulla aiempi tili?<Link href="/migration-compte">Siirrä tilini ja säilytä hakemukseni</Link></p>
          )}
          {!signingUp && <p className="auth-recovery">Unohditko salasanasi? Ota yhteyttä Globalpartnerskyn tiimiin pääsyn palauttamiseksi.</p>}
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
      if (!response.ok) throw new Error(payload.error || "Siirto epäonnistui. Yritä uudelleen.");
      queryClient.clear();
      queryClient.setQueryData(getGetMeQueryKey(), payload as Profile);
      navigate(payload.role === 'client' ? '/espace-client' : '/equipe');
    } catch (cause) {
      setError(errMsg(cause, "Siirto epäonnistui. Yritä uudelleen."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <span className="auth-card-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
      <span className="eyebrow red">Suojattu siirto</span>
      <h2>Säilytä hakemuksesi</h2>
      <p className="auth-intro">Vanhalla tililläsi on yhteys. Valitse Globalpartnersky-salasana: profiilisi, tiimiroolisi ja niihin liittyvät hakemukset pysyvät ennallaan.</p>
      <label className="auth-field">
        <span>Uusi salasana</span>
        <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={128} required />
        <small>Vähintään 8 merkkiä, sisältäen vähintään yhden kirjaimen ja numeron.</small>
      </label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="button button-red auth-submit" type="submit" disabled={busy}>
        {busy ? "Siirto käynnissä…" : "Aktivoi Globalpartnersky-tilini"} <ArrowRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
