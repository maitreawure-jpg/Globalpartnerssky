import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { AlertTriangle, RotateCcw, LogIn, ShieldX } from 'lucide-react';
import { errMsg } from '@/lib/format';

export function Skel({ lines = 3, tall = false }: { lines?: number; tall?: boolean }) {
  return (
    <div className="skel-wrap" aria-busy="true" aria-label="Caricamento">
      {Array.from({ length: lines }).map((_, i) => <span key={i} className={`skel${tall ? ' tall' : ''}`} style={{ width: `${92 - i * 11}%` }} />)}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "Caricamento non riuscito" }: { error: unknown; onRetry?: () => void; title?: string }) {
  return (
    <div className="state state-error" role="alert" data-testid="state-error">
      <AlertTriangle size={26} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{errMsg(error)}</p>
        {onRetry && <button type="button" className="btn-line" onClick={onRetry} data-testid="button-retry"><RotateCcw size={15} /> Riprova</button>}
      </div>
    </div>
  );
}

export function Empty({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="state state-empty" data-testid="state-empty">
      <span className="state-icon">{icon}</span>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function SignInPrompt({ title, text }: { title: string; text: string }) {
  const dest = typeof window !== 'undefined' ? window.location.href : '';
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return (
    <section className="section gate">
      <div className="container narrow gate-card">
        <span className="state-icon big"><LogIn size={28} /></span>
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="gate-actions">
          <a className="button button-red" href={`${base}/sign-in?redirect_url=${encodeURIComponent(dest)}`} data-testid="link-gate-signin">Accedi</a>
          <a className="button button-navy-line" href={`${base}/sign-up?redirect_url=${encodeURIComponent(dest)}`} data-testid="link-gate-signup">Crea un account</a>
        </div>
      </div>
    </section>
  );
}

export function Denied({ text = "Quest'area è riservata al team Globalpartnersky. Se ritieni che si tratti di un errore, contatta un amministratore." }: { text?: string }) {
  return (
    <section className="section gate" data-testid="state-denied">
      <div className="container narrow gate-card">
        <span className="state-icon big red"><ShieldX size={28} /></span>
        <h1>Accesso limitato</h1>
        <p>{text}</p>
        <Link href="/espace-client" className="button button-red">Vai all'area clienti</Link>
      </div>
    </section>
  );
}
