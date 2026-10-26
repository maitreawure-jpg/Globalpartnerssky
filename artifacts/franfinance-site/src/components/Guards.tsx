import type { ReactNode } from 'react';
import { useAuth } from '@clerk/react';
import { useGetMe, getGetMeQueryKey, type Profile } from '@workspace/api-client-react';
import { Skel, ErrorState, SignInPrompt, Denied } from '@/components/States';

export function useMe() {
  const { isSignedIn, isLoaded } = useAuth();
  const q = useGetMe({ query: { enabled: !!isSignedIn, queryKey: getGetMeQueryKey(), staleTime: 60_000 } });
  return { ...q, isSignedIn: !!isSignedIn, authLoaded: isLoaded, me: isSignedIn ? q.data : undefined };
}
export const isStaff = (p?: Profile) => p?.role === 'staff' || p?.role === 'admin';

type Level = 'client' | 'staff' | 'admin';
export function Protected({ level = 'client', children, gateTitle, gateText }: { level?: Level; children: (me: Profile) => ReactNode; gateTitle?: string; gateText?: string }) {
  const { authLoaded, isSignedIn, me, isLoading, error, refetch } = useMe();
  if (!authLoaded || (isSignedIn && isLoading)) return <section className="section"><div className="container"><Skel lines={5} tall /></div></section>;
  if (!isSignedIn) return <SignInPrompt title={gateTitle ?? 'Connexion requise'} text={gateText ?? 'Connectez-vous pour accéder à cet espace. Vous serez ramené ici automatiquement.'} />;
  if (error || !me) return <section className="section"><div className="container narrow"><ErrorState error={error} onRetry={() => refetch()} /></div></section>;
  if (level === 'staff' && !isStaff(me)) return <Denied />;
  if (level === 'admin' && me.role !== 'admin') return <Denied text="La gestion des membres est réservée aux administrateurs." />;
  return <>{children(me)}</>;
}
