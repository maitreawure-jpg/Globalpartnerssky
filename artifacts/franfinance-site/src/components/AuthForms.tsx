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
      if (!response.ok) throw new Error(payload.error || 'Connexion impossible. Réessayez.');
      queryClient.clear();
      queryClient.setQueryData(getGetMeQueryKey(), payload as Profile);
      navigate(destination('/espace-client'));
    } catch (cause) {
      setError(errMsg(cause, 'Connexion impossible. Réessayez.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Espace client sécurisé</span>
          <h1>{signingUp ? <>Préparez votre demande, <em>à votre rythme</em>.</> : <>Retrouvez votre <em>dossier</em>.</>}</h1>
          <ul className="auth-points">
            <li>Brouillon enregistré, modifiable jusqu’à l’envoi</li>
            <li>Pièces justificatives déposées dans un espace privé</li>
            <li>Échanges écrits avec l’équipe qui étudie votre dossier</li>
          </ul>
        </div>
        <p className="auth-fine">Une demande étudiée n’est ni une offre ni un accord de financement. Un crédit vous engage et doit être remboursé.</p>
      </aside>
      <div className="auth-main">
        <form className="auth-card" onSubmit={submit} noValidate>
          <span className="auth-card-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
          <span className="eyebrow red">Espace client KL-FINANCE</span>
          <h2>{signingUp ? 'Créer mon compte' : 'Bon retour'}</h2>
          <p className="auth-intro">{signingUp ? 'Un compte pour préparer et suivre votre demande.' : 'Connectez-vous pour retrouver vos demandes et vos échanges.'}</p>
          {signingUp && (
            <label className="auth-field">
              <span>Nom complet</span>
              <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={120} required />
            </label>
          )}
          <label className="auth-field">
            <span>Adresse e-mail</span>
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
          </label>
          <label className="auth-field">
            <span>Mot de passe</span>
            <input type="password" autoComplete={signingUp ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={signingUp ? 8 : 1} maxLength={128} required />
            {signingUp && <small>8 caractères minimum, avec au moins une lettre et un chiffre.</small>}
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-red auth-submit" type="submit" disabled={busy}>
            {busy ? 'Veuillez patienter…' : signingUp ? 'Créer mon compte' : 'Me connecter'} <ArrowRight size={17} aria-hidden="true" />
          </button>
          <p className="auth-switch">
            {signingUp ? 'Vous avez déjà un compte ?' : 'Vous n’avez pas de compte ?'}{' '}
            <Link href={signingUp ? '/sign-in' : '/sign-up'}>{signingUp ? 'Se connecter' : 'Créer un compte'}</Link>
          </p>
          <p className="auth-privacy"><ShieldCheck size={16} aria-hidden="true" /> Vos identifiants sont protégés. Aucun code de confirmation n’est envoyé à l’inscription.</p>
          {signingUp && <p className="auth-recovery">Sans confirmation e-mail, l’adresse saisie n’est pas vérifiée. Utilisez une adresse qui vous appartient.</p>}
          {!signingUp && (
            <p className="auth-legacy">Vous aviez un ancien compte ? <Link href="/migration-compte">Migrer mon compte et conserver mes dossiers</Link></p>
          )}
          {!signingUp && <p className="auth-recovery">Mot de passe oublié ? Contactez l’équipe KL-FINANCE pour récupérer l’accès.</p>}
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
      if (!response.ok) throw new Error(payload.error || 'Migration impossible. Réessayez.');
      queryClient.clear();
      queryClient.setQueryData(getGetMeQueryKey(), payload as Profile);
      navigate(payload.role === 'client' ? '/espace-client' : '/equipe');
    } catch (cause) {
      setError(errMsg(cause, 'Migration impossible. Réessayez.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <span className="auth-card-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
      <span className="eyebrow red">Migration sécurisée</span>
      <h2>Conservez vos dossiers</h2>
      <p className="auth-intro">Votre ancien compte est connecté. Choisissez un mot de passe KL-FINANCE : votre profil, votre rôle d’équipe et les dossiers associés restent inchangés.</p>
      <label className="auth-field">
        <span>Nouveau mot de passe</span>
        <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={128} required />
        <small>8 caractères minimum, avec au moins une lettre et un chiffre.</small>
      </label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="button button-red auth-submit" type="submit" disabled={busy}>
        {busy ? 'Migration en cours…' : 'Activer mon compte KL-FINANCE'} <ArrowRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
