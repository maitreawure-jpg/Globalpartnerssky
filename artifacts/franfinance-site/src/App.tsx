import { useEffect, useRef } from 'react';
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { frFR } from '@clerk/localizations';
import { Switch, Route, Redirect, useLocation, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Layout, Brand } from '@/components/Layout';
import Home from '@/pages/Home';
import CreditPage from '@/pages/Credit';
import Simulation from '@/pages/Simulation';
import ContentRoute from '@/pages/ContentRoute';
import SearchPage from '@/pages/Search';
import Sitemap from '@/pages/Sitemap';
import CookieSettings from '@/pages/CookieSettings';
import InquiryPage from '@/pages/InquiryPage';
import ApplicationForm from '@/pages/ApplicationForm';
import ClientSpace from '@/pages/ClientSpace';
import ClientCase from '@/pages/ClientCase';
import TeamOverview from '@/pages/team/TeamOverview';
import TeamCase from '@/pages/team/TeamCase';
import TeamInquiries from '@/pages/team/TeamInquiries';
import TeamMembers from '@/pages/team/TeamMembers';
import { useMeta } from '@/lib/meta';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, err) => {
        const s = (err as { status?: number })?.status;
        if (s && s >= 400 && s < 500) return false;
        return count < 2;
      },
    },
  },
});

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const NAVY = '#0c1a3d';
const RED = '#e01e37';
const clerkAppearance = {
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: RED,
    colorForeground: '#121a30',
    colorMutedForeground: '#4a5270',
    colorDanger: '#b8142a',
    colorBackground: '#fffdf9',
    colorInput: '#ffffff',
    colorInputForeground: '#121a30',
    colorNeutral: NAVY,
    fontFamily: "'Manrope', system-ui, sans-serif",
    borderRadius: '12px',
  },
  elements: {
    rootBox: { width: '100%', display: 'flex', justifyContent: 'center' },
    cardBox: { background: '#fffdf9', borderRadius: '22px', width: '440px', maxWidth: '100%', overflow: 'hidden', boxShadow: '0 30px 60px -30px rgba(12,26,61,.55)', border: '1px solid #e4e0d6' },
    card: { boxShadow: 'none', border: 0, background: 'transparent', borderRadius: 0 },
    footer: { boxShadow: 'none', border: 0, background: '#f2eee6', borderRadius: 0 },
    headerTitle: { fontFamily: "'Fraunces', Georgia, serif", color: NAVY, fontSize: '1.6rem', fontWeight: 700 },
    headerSubtitle: { color: '#4a5270' },
    socialButtonsBlockButtonText: { color: NAVY, fontWeight: 700 },
    formFieldLabel: { color: NAVY, fontWeight: 700 },
    footerActionLink: { color: RED, fontWeight: 800 },
    footerActionText: { color: '#4a5270' },
    dividerText: { color: '#4a5270' },
    identityPreviewEditButton: { color: RED },
    formFieldSuccessText: { color: '#1d6b45' },
    alertText: { color: '#121a30' },
    logoBox: { height: '44px', justifyContent: 'center' },
    logoImage: { height: '40px' },
    socialButtonsBlockButton: { border: '1.5px solid #d8d2c4', background: '#fff' },
    formButtonPrimary: { background: RED, color: '#fff', fontWeight: 800, borderRadius: '999px', padding: '12px', boxShadow: 'none' },
    formFieldInput: { border: '1.5px solid #d8d2c4', background: '#fff', color: '#121a30' },
    footerAction: { justifyContent: 'center' },
    dividerLine: { background: '#e4e0d6' },
    alert: { border: '1px solid #f3c2c9', background: '#fdf0f2' },
    otpCodeFieldInput: { border: '1.5px solid #d8d2c4', color: NAVY },
    formFieldRow: { marginBottom: '4px' },
    main: { gap: '18px' },
  },
};

function AuthShell({ mode }: { mode: 'in' | 'up' }) {
  useMeta(mode === 'in' ? 'Connexion — Globalpartnersky' : 'Créer un compte — Globalpartnersky');
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Espace client sécurisé</span>
          <h1>{mode === 'in' ? <>Retrouvez votre <em>dossier</em>.</> : <>Préparez votre demande, <em>à votre rythme</em>.</>}</h1>
          <ul className="auth-points">
            <li>Brouillon enregistré, modifiable jusqu’à l’envoi</li>
            <li>Pièces justificatives déposées dans un espace privé</li>
            <li>Échanges écrits avec l’équipe qui étudie votre dossier</li>
          </ul>
        </div>
        <p className="auth-fine">Une demande étudiée n’est ni une offre ni un accord de financement. Un crédit vous engage et doit être remboursé.</p>
      </aside>
      <div className="auth-main">
        {mode === 'in'
          ? <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
          : <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />}
      </div>
    </div>
  );
}
const SignInPage = () => <AuthShell mode="in" />;
const SignUpPage = () => <AuthShell mode="up" />;

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);
  return null;
}

function HomeRoute() {
  useMeta('Globalpartnersky — Préparer et suivre sa demande de crédit', 'Guides sur le crédit à la consommation, calculateur pédagogique et espace sécurisé pour préparer et suivre votre demande auprès de l’équipe Globalpartnersky.');
  return (
    <>
      <Show when="signed-in"><Redirect to="/espace-client" /></Show>
      <Show when="signed-out"><Home /></Show>
    </>
  );
}

function SiteRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={HomeRoute} />
        <Route path="/simulation" component={Simulation} />
        <Route path="/simulation/" component={Simulation} />
        <Route path="/solutions-credits/:slug/" component={CreditPage} />
        <Route path="/solutions-credits/:slug" component={CreditPage} />
        <Route path="/recherche" component={SearchPage} />
        <Route path="/recherche/" component={SearchPage} />
        <Route path="/plan-du-site/" component={Sitemap} />
        <Route path="/plan-du-site" component={Sitemap} />
        <Route path="/gestion-des-cookies/" component={CookieSettings} />
        <Route path="/gestion-des-cookies" component={CookieSettings} />
        <Route path="/contactez-nous/">{() => <InquiryPage kind="contact" />}</Route>
        <Route path="/contactez-nous">{() => <InquiryPage kind="contact" />}</Route>
        <Route path="/etre-rappele-conseiller-franfinance/">{() => <InquiryPage kind="callback" />}</Route>
        <Route path="/etre-rappele-conseiller-franfinance">{() => <InquiryPage kind="callback" />}</Route>
        <Route path="/reclamations/">{() => <InquiryPage kind="complaint" />}</Route>
        <Route path="/reclamations">{() => <InquiryPage kind="complaint" />}</Route>
        <Route path="/desinscription/">{() => <InquiryPage kind="unsubscribe" />}</Route>
        <Route path="/desinscription">{() => <InquiryPage kind="unsubscribe" />}</Route>
        <Route path="/demande-credit" component={ApplicationForm} />
        <Route path="/demande-credit/" component={ApplicationForm} />
        <Route path="/espace-client" component={ClientSpace} />
        <Route path="/espace-client/" component={ClientSpace} />
        <Route path="/espace-client/dossiers/:id" component={ClientCase} />
        <Route path="/equipe" component={TeamOverview} />
        <Route path="/equipe/" component={TeamOverview} />
        <Route path="/equipe/dossiers/:id" component={TeamCase} />
        <Route path="/equipe/messages" component={TeamInquiries} />
        <Route path="/equipe/membres" component={TeamMembers} />
        <Route component={ContentRoute} />
      </Switch>
    </Layout>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        ...frFR,
        signIn: { ...frFR.signIn, start: { ...frFR.signIn?.start, title: 'Connexion à votre espace', subtitle: 'Accédez à vos demandes et à vos échanges' } },
        signUp: { ...frFR.signUp, start: { ...frFR.signUp?.start, title: 'Créer votre espace client', subtitle: 'Pour préparer et suivre votre demande' } },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route><SiteRoutes /></Route>
        </Switch>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
