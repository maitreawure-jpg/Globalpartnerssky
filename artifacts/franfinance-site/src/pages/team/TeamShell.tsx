import type { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { FolderKanban, Inbox, Users, Files } from 'lucide-react';
import type { Profile } from '@workspace/api-client-react';

export function TeamShell({ me, title, sub, children, actions }: { me: Profile; title: string; sub?: string; children: ReactNode; actions?: ReactNode }) {
  const [loc] = useLocation();
  const tabs = [
    { href: '/equipe', label: "Richieste", Icon: FolderKanban, on: loc === '/equipe' || loc.startsWith('/equipe/dossiers') },
    { href: '/equipe/messages', label: "Messaggi in arrivo", Icon: Inbox, on: loc.startsWith('/equipe/messages') },
    ...(me.role === 'admin' ? [
      { href: '/equipe/lomakepyynnot', label: "Moduli pubblici", Icon: Files, on: loc.startsWith('/equipe/lomakepyynnot') },
      { href: '/equipe/membres', label: "Membri", Icon: Users, on: loc.startsWith('/equipe/membres') },
    ] : []),
  ];
  return (
    <div className="team">
      <div className="team-bar">
        <div className="container team-bar-in">
          <span className="team-tag">Area team · {me.role === 'admin' ? 'Amministratore' : 'Consulente'}</span>
          <nav className="team-tabs" aria-label="Navigazione team">
            {tabs.map(({ href, label, Icon, on }) => (
              <Link key={href} href={href} className={on ? 'is-on' : ''} aria-current={on ? 'page' : undefined} data-testid={`tab-${href.split('/').pop()}`}><Icon size={16} /> {label}</Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="container team-head">
        <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
        {actions}
      </div>
      <div className="container team-body">{children}</div>
    </div>
  );
}
