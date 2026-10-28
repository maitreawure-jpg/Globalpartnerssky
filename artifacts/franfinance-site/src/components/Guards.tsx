import type { ReactNode } from 'react';
import { useGetMe, getGetMeQueryKey, type Profile } from '@workspace/api-client-react';
import { Skel, ErrorState, SignInPrompt, Denied } from '@/components/States';

export function useMe() {
  const q = useGetMe({ query: { queryKey: getGetMeQueryKey(), staleTime: 60_000, retry: false } });
  const signedIn = !!q.data;
  return { ...q, isSignedIn: signedIn, authLoaded: !q.isLoading, me: signedIn ? q.data as Profile : undefined };
}
export const isStaff = (p?: Profile) => p?.role === 'staff' || p?.role === 'admin';

type Level = 'client' | 'staff' | 'admin';
export function Protected({ level = 'client', children, gateTitle, gateText }: { level?: Level; children: (me: Profile) => ReactNode; gateTitle?: string; gateText?: string }) {
  const { authLoaded, isSignedIn, me, isLoading, error, refetch } = useMe();
  if (!authLoaded || (isSignedIn && isLoading)) return <section className="section"><div className="container"><Skel lines={5} tall /></div></section>;
  if (!isSignedIn) return <SignInPrompt title={gateTitle ?? "Kirjautuminen vaaditaan"} text={gateText ?? "Kirjaudu sisään päästäksesi tähän tilaan. Palaat takaisin tähän näkymään automaattisesti."} />;
  if (error || !me) return <section className="section"><div className="container narrow"><ErrorState error={error} onRetry={() => refetch()} /></div></section>;
  if (level === 'staff' && !isStaff(me)) return <Denied />;
  if (level === 'admin' && me.role !== 'admin') return <Denied text="Jäsenten hallinta on rajoitettu ylläpitäjille." />;
  return <>{children(me)}</>;
}
