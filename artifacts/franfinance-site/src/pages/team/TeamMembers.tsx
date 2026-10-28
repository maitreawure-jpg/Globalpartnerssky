import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Users, Search } from 'lucide-react';
import { useGetLegacyMigrationStatus, useListTeamMembers, useUpdateTeamMember, getListTeamMembersQueryKey, type MemberInputRole, type Profile } from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { Skel, ErrorState, Empty } from '@/components/States';
import { TeamShell } from '@/pages/team/TeamShell';
import { errMsg } from '@/lib/format';
import { useMeta } from '@/lib/meta';

const ROLE: Record<MemberInputRole, string> = { client: 'Client', staff: 'Conseiller', admin: 'Administrateur' };

export default function TeamMembers() {
  useMeta('Équipe · Membres — KL-FINANCE');
  return <Protected level="admin">{(me) => <Members me={me} />}</Protected>;
}

function Members({ me }: { me: Profile }) {
  const list = useListTeamMembers({ query: { queryKey: getListTeamMembersQueryKey() } });
  const migration = useGetLegacyMigrationStatus({ query: { refetchInterval: 30_000, refetchOnWindowFocus: true } });
  const upd = useUpdateTeamMember();
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const items = (list.data ?? []).filter((m) => !q || `${m.name} ${m.email}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.role === b.role ? a.email.localeCompare(b.email) : a.role === 'admin' ? -1 : b.role === 'admin' ? 1 : a.role === 'staff' ? -1 : 1));

  const change = (id: string, role: MemberInputRole) => {
    setPending(id);
    upd.mutate({ data: { id, role } }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListTeamMembersQueryKey() }),
      onSettled: () => setPending(null),
    });
  };

  return (
    <TeamShell me={me} title="Membres" sub="Comptes inscrits sur le site. Attribuez le rôle Conseiller ou Administrateur aux membres de l’équipe ; tout nouveau compte est client par défaut.">
      {migration.isLoading ? <p className="auth-fine" aria-live="polite">Vérification des anciens comptes…</p>
        : migration.isError ? <p className="form-error" role="alert">Impossible de vérifier l’avancement de la migration des comptes. Gardez Clerk actif et réessayez.</p>
        : !migration.data ? <p className="auth-fine" aria-live="polite">Vérification des anciens comptes…</p>
        : migration.data.clerkRetirementReady
          ? <p className="auth-fine" role="status">Tous les profils ont un mot de passe KL-FINANCE. La suppression du pont Clerk peut être évaluée après vérification finale.</p>
          : <p className="auth-fine" role="status">{migration.data.remainingProfiles} {migration.data.remainingProfiles > 1 ? 'anciens comptes' : 'ancien compte'} à migrer sur {migration.data.totalProfiles}. Gardez Clerk actif jusqu’à la migration de tous les clients et membres de l’équipe.</p>}
      <div className="toolbar"><label className="inline-search grow"><Search size={17} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom ou e-mail" aria-label="Rechercher un membre" data-testid="input-member-search" /></label></div>
      {upd.isError && <p className="form-error" role="alert">{errMsg(upd.error, 'Changement de rôle refusé.')}</p>}
      {list.isLoading ? <Skel lines={6} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
        : items.length === 0 ? <Empty icon={<Users size={22} />} title="Aucun compte trouvé" />
        : (
          <div className="table-wrap">
            <table className="tbl" data-testid="table-members">
              <thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th></tr></thead>
              <tbody>
                {items.map((m) => {
                  const self = m.id === me.id;
                  return (
                    <tr key={m.id} data-testid={`row-member-${m.id}`}>
                      <td><span className="avatar" aria-hidden="true">{(m.name || m.email).slice(0, 1).toUpperCase()}</span><strong>{m.name || '—'}</strong>{self && <small>Vous</small>}</td>
                      <td>{m.email}</td>
                      <td>
                        {self ? <span className={`badge role-${m.role}`} title="Vous ne pouvez pas modifier votre propre rôle">{ROLE[m.role]}</span> : (
                          <select value={m.role} disabled={pending === m.id} onChange={(e) => change(m.id, e.target.value as MemberInputRole)} aria-label={`Rôle de ${m.email}`} data-testid={`select-role-${m.id}`}>
                            {(Object.keys(ROLE) as MemberInputRole[]).map((r) => <option key={r} value={r}>{ROLE[r]}</option>)}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
    </TeamShell>
  );
}
