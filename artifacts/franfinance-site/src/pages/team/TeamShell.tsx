import type { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { FolderKanban, Inbox, Users } from 'lucide-react';
import type { Profile } from '@workspace/api-client-react';

export function TeamShell({ me, title, sub, children, actions }: { me: Profile; title: string; sub?: string; children: ReactNode; actions?: ReactNode }) {
  const [loc] = useLocation();
  const tabs = [
    { href: '/equipe', label: 'Dossiers', Icon: FolderKanban, on: loc === '/equipe' || loc.startsWith('/equipe/dossiers') },
    { href: '/equipe/messages', label: 'Demandes entrantes', Icon: Inbox, on: loc.startsWith('/equipe/messages') },
    ...(me.role === 'admin' ? [{ href: '/equipe/membres', label: 'Membres', Icon: Users, on: loc.startsWith('/equipe/membres') }] : []),
  ];
  return (
    <div className="team">
      <div className="team-bar">
        <div className="container team-bar-in">
          <span className="team-tag">Espace équipe · {me.role === 'admin' ? 'Administrateur' : 'Conseiller'}</span>
          <nav className="team-tabs" aria-label="Navigation équipe">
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
