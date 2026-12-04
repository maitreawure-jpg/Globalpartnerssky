import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Users, Search } from 'lucide-react';
import { useGetLegacyMigrationStatus, useListTeamMembers, useUpdateTeamMember, getListTeamMembersQueryKey, type MemberInputRole, type Profile } from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { Skel, ErrorState, Empty } from '@/components/States';
import { TeamShell } from '@/pages/team/TeamShell';
import { errMsg } from '@/lib/format';
import { useMeta } from '@/lib/meta';

const ROLE: Record<MemberInputRole, string> = { client: "Cliente", staff: "Consulente", admin: "Amministratore" };

export default function TeamMembers() {
  useMeta("Team · Membri — Globalpartnersky");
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
    <TeamShell me={me} title="Membri" sub="Account registrati sul sito. Assegna ai membri del team il ruolo di consulente o amministratore; i nuovi account sono clienti per impostazione predefinita.">
      {migration.isLoading ? <p className="auth-fine" aria-live="polite">Verifica degli account precedenti…</p>
        : migration.isError ? <p className="form-error" role="alert">Impossibile verificare lo stato della migrazione degli account precedenti. Riprova più tardi.</p>
        : !migration.data ? <p className="auth-fine" aria-live="polite">Verifica degli account precedenti…</p>
        : migration.data.clerkRetirementReady
          ? <p className="auth-fine" role="status">Tutti gli account utilizzano l'accesso Globalpartnersky.</p>
          : <p className="auth-fine" role="status">{migration.data.remainingProfiles} {migration.data.remainingProfiles > 1 ? "account precedenti" : "account precedente"} in attesa di migrazione ({migration.data.totalProfiles} in totale). L'accesso precedente resterà disponibile durante la migrazione.</p>}
      <div className="toolbar"><label className="inline-search grow"><Search size={17} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome o e-mail" aria-label="Cerca un membro" data-testid="input-member-search" /></label></div>
      {upd.isError && <p className="form-error" role="alert">{errMsg(upd.error, "Modifica del ruolo rifiutata.")}</p>}
      {list.isLoading ? <Skel lines={6} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
        : items.length === 0 ? <Empty icon={<Users size={22} />} title="Nessun account trovato" />
        : (
          <div className="table-wrap">
            <table className="tbl" data-testid="table-members">
              <thead><tr><th>Nome</th><th>E-mail</th><th>Ruolo</th></tr></thead>
              <tbody>
                {items.map((m) => {
                  const self = m.id === me.id;
                  return (
                    <tr key={m.id} data-testid={`row-member-${m.id}`}>
                      <td><span className="avatar" aria-hidden="true">{(m.name || m.email).slice(0, 1).toUpperCase()}</span><strong>{m.name || '—'}</strong>{self && <small>Tu</small>}</td>
                      <td>{m.email}</td>
                      <td>
                        {self ? <span className={`badge role-${m.role}`} title="Non puoi modificare il tuo ruolo">{ROLE[m.role]}</span> : (
                          <select value={m.role} disabled={pending === m.id} onChange={(e) => change(m.id, e.target.value as MemberInputRole)} aria-label={`Ruolo di ${m.email}`} data-testid={`select-role-${m.id}`}>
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
