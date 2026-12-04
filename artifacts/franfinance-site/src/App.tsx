import { useEffect, useRef } from 'react';
import { ClerkProvider, SignIn, SignUp, useAuth, useClerk } from '@clerk/react';
import { itIT } from '@clerk/localizations';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { Switch, Route, Link, useLocation, useSearch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Layout, Brand } from '@/components/Layout';
import Home from '@/pages/Home';
import About from '@/pages/About';
import HowToApply from '@/pages/HowToApply';
import PublicApply from '@/pages/PublicApply';
import PublicIntake from '@/pages/PublicIntake';
import PersonalLoan from '@/pages/PersonalLoan';
import { ThankYou, Rejected } from '@/pages/Outcome';
import CreditPage from '@/pages/Credit';
import Simulation from '@/pages/Simulation';
import ContentRoute from '@/pages/ContentRoute';
import SearchPage from '@/pages/Search';
import CookieSettings from '@/pages/CookieSettings';
import InquiryPage from '@/pages/InquiryPage';
import ApplicationForm from '@/pages/ApplicationForm';
import ClientSpace from '@/pages/ClientSpace';
import ClientCase from '@/pages/ClientCase';
import ClientInquiry from '@/pages/ClientInquiry';
import TeamOverview from '@/pages/team/TeamOverview';
import TeamCase from '@/pages/team/TeamCase';
import TeamInquiry from '@/pages/team/TeamInquiry';
import TeamInquiries from '@/pages/team/TeamInquiries';
import TeamPublicIntakes from '@/pages/team/TeamPublicIntakes';
import TeamMembers from '@/pages/team/TeamMembers';
import { useMeta } from '@/lib/meta';
import { AuthForm, PasswordUpgradeForm } from '@/components/AuthForms';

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
const globalpartnerskyAuthAppearance = {
  elements: {
    footer: { display: 'none' },
  },
};

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

if (!clerkPubKey) {
  throw new Error("Impossibile inizializzare l'accesso a Globalpartnersky.");
}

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
  useMeta("Globalpartnersky — Informazioni sul credito e richieste", "Consulta le informazioni sul credito, valuta le opzioni e invia una richiesta di contatto a Globalpartnersky.");
  return <Home />;
}

function AuthRoute({ mode }: { mode: 'in' | 'up' }) {
  useMeta(mode === 'in' ? "Accedi — Globalpartnersky" : "Crea un account — Globalpartnersky");
  return <AuthForm mode={mode} />;
}

function PublicApplicationRoute() {
  const search = useSearch();
  const editId = new URLSearchParams(search).get('edit');
  return editId ? <ApplicationForm /> : <PublicApply />;
}

function LegacyMigrationRoute() {
  useMeta("Migra il tuo account — Globalpartnersky");
  const { isLoaded, isSignedIn } = useAuth();
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Migrazione dell'account</span>
          <h1>Mantieni l'accesso<em>alle tue richieste</em>.</h1>
            <p className="auth-fine">Accedi con il tuo vecchio account oppure creane uno verificato per collegare la tua identità all'area clienti Globalpartnersky.</p>
        </div>
        <p className="auth-fine">Questo passaggio conserva il tuo account e l'accesso alle richieste già salvate.</p>
      </aside>
      <div className="auth-main">
        {!isLoaded ? <div className="auth-card">Caricamento…</div> : isSignedIn ? <PasswordUpgradeForm /> : (
          <div className="legacy-signin">
            <p className="eyebrow red">Account precedente</p>
            <h2>Verifica il tuo account</h2>
            <p>Accedi con il tuo account precedente oppure creane uno verificato. Potrai quindi scegliere una password Globalpartnersky.</p>
            <SignIn
              routing="path"
              path={`${basePath}/migration-compte`}
              forceRedirectUrl={`${basePath}/migration-compte`}
              fallbackRedirectUrl={`${basePath}/migration-compte`}
              signUpUrl={`${basePath}/migration-compte/inscription`}
            />
            <p className="auth-switch auth-legacy">Non hai ancora un account? <Link href="/migration-compte/inscription">Crea un account Globalpartnersky</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}

function LegacySignUpRoute() {
  useMeta("Verifica l'account — Globalpartnersky");
  const { isLoaded, isSignedIn } = useAuth();
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Verifica sicura dell'account</span>
          <h1>Verifica il tuo<em> indirizzo e-mail</em>.</h1>
          <p className="auth-fine">L'indirizzo verificato serve a collegare gli account precedenti e ad attivare in sicurezza gli account amministratore.</p>
        </div>
        <p className="auth-fine">Dopo la verifica potrai scegliere la tua password Globalpartnersky.</p>
      </aside>
      <div className="auth-main">
        {!isLoaded ? <div className="auth-card">Caricamento…</div> : isSignedIn ? <PasswordUpgradeForm /> : (
          <div className="legacy-signin">
            <SignUp
              routing="path"
              path={`${basePath}/migration-compte/inscription`}
              signInUrl={`${basePath}/migration-compte`}
              forceRedirectUrl={`${basePath}/migration-compte`}
              fallbackRedirectUrl={`${basePath}/migration-compte`}
            />
            <p className="auth-switch auth-legacy">Hai già un account? <Link href="/migration-compte">Accedi</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}

function SiteRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={HomeRoute} />
        <Route path="/how-to-apply" component={HowToApply} />
        <Route path="/about" component={About} />
        <Route path="/contact">{() => <InquiryPage kind="contact" />}</Route>
        <Route path="/contact/">{() => <InquiryPage kind="contact" />}</Route>
        <Route path="/personal-loan" component={PersonalLoan} />
        <Route path="/personal-loan/" component={PersonalLoan} />
        <Route path="/thank-you" component={ThankYou} />
        <Route path="/thank-you/" component={ThankYou} />
        <Route path="/rejected" component={Rejected} />
        <Route path="/rejected/" component={Rejected} />
        <Route path="/simulation" component={Simulation} />
        <Route path="/simulation/" component={Simulation} />
        <Route path="/solutions-credits/:slug/" component={CreditPage} />
        <Route path="/solutions-credits/:slug" component={CreditPage} />
        <Route path="/recherche" component={SearchPage} />
        <Route path="/recherche/" component={SearchPage} />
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
        <Route path="/demande-credit" component={PublicApplicationRoute} />
        <Route path="/demande-credit/" component={PublicApplicationRoute} />
        <Route path="/laheta-tietoja" component={PublicIntake} />
        <Route path="/laheta-tietoja/" component={PublicIntake} />
        <Route path="/espace-client" component={ClientSpace} />
        <Route path="/espace-client/" component={ClientSpace} />
        <Route path="/espace-client/dossiers/:id" component={ClientCase} />
        <Route path="/espace-client/messages/:id" component={ClientInquiry} />
        <Route path="/equipe" component={TeamOverview} />
        <Route path="/equipe/" component={TeamOverview} />
        <Route path="/equipe/dossiers/:id" component={TeamCase} />
        <Route path="/equipe/messages/:id" component={TeamInquiry} />
        <Route path="/equipe/messages" component={TeamInquiries} />
        <Route path="/equipe/lomakepyynnot" component={TeamPublicIntakes} />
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
      appearance={globalpartnerskyAuthAppearance}
      localization={itIT}
      signInUrl={`${basePath}/migration-compte`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/sign-in" component={() => <AuthRoute mode="in" />} />
          <Route path="/sign-up" component={() => <AuthRoute mode="up" />} />
          <Route path="/migration-compte/inscription" component={LegacySignUpRoute} />
          <Route path="/migration-compte/inscription/:rest*" component={LegacySignUpRoute} />
          <Route path="/migration-compte" component={LegacyMigrationRoute} />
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
