import { useEffect, useRef } from 'react';
import { ClerkProvider, SignIn, SignUp, useAuth, useClerk } from '@clerk/react';
import { fiFI } from '@clerk/localizations';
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
  throw new Error("Globalpartnerskyn kirjautumista ei voitu alustaa.");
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
  useMeta("Globalpartnersky — Rahoitustietoa ja hakemus", "Tutustu rahoitustietoihin, arvioi vaihtoehtoja ja lähetä yhteydenottopyyntö Globalpartnerskylle.");
  return <Home />;
}

function AuthRoute({ mode }: { mode: 'in' | 'up' }) {
  useMeta(mode === 'in' ? "Kirjaudu sisään — Globalpartnersky" : "Luo tili — Globalpartnersky");
  return <AuthForm mode={mode} />;
}

function PublicApplicationRoute() {
  const search = useSearch();
  const editId = new URLSearchParams(search).get('edit');
  return editId ? <ApplicationForm /> : <PublicApply />;
}

function LegacyMigrationRoute() {
  useMeta("Siirrä tilini — Globalpartnersky");
  const { isLoaded, isSignedIn } = useAuth();
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Tilin siirto</span>
          <h1>Säilytä pääsy<em>hakemuksiisi</em>.</h1>
            <p className="auth-fine">Kirjaudu vanhalla tililläsi tai luo vahvistettu tili yhdistääksesi identiteettisi Globalpartnersky-asiakastilaan.</p>
        </div>
        <p className="auth-fine">Tämä vaihe säilyttää käyttäjätunnuksesi ja pääsyn jo tallennettuihin hakemuksiin.</p>
      </aside>
      <div className="auth-main">
        {!isLoaded ? <div className="auth-card">Ladataan…</div> : isSignedIn ? <PasswordUpgradeForm /> : (
          <div className="legacy-signin">
            <p className="eyebrow red">Vanha tili</p>
            <h2>Vahvista tilisi</h2>
            <p>Kirjaudu aiemmalla tililläsi tai luo vahvistettu tili. Sen jälkeen voit valita paikallisen Globalpartnersky-salasanan.</p>
            <SignIn
              routing="path"
              path={`${basePath}/migration-compte`}
              forceRedirectUrl={`${basePath}/migration-compte`}
              fallbackRedirectUrl={`${basePath}/migration-compte`}
              signUpUrl={`${basePath}/migration-compte/inscription`}
            />
            <p className="auth-switch auth-legacy">Pas encore de compte ? <Link href="/migration-compte/inscription">Créer un compte Globalpartnersky</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}

function LegacySignUpRoute() {
  useMeta("Vahvista tili — Globalpartnersky");
  const { isLoaded, isSignedIn } = useAuth();
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Brand />
        <div>
          <span className="eyebrow">Suojattu tilin vahvistus</span>
          <h1>Vahvista<em> sähköpostiosoitteesi</em>.</h1>
          <p className="auth-fine">Vahvistettua osoitetta käytetään vanhojen tilien yhdistämiseen ja ylläpitäjätilin turvalliseen aktivointiin.</p>
        </div>
        <p className="auth-fine">Valitse vahvistuksen jälkeen oma Globalpartnersky-salasanasi.</p>
      </aside>
      <div className="auth-main">
        {!isLoaded ? <div className="auth-card">Ladataan…</div> : isSignedIn ? <PasswordUpgradeForm /> : (
          <div className="legacy-signin">
            <SignUp
              routing="path"
              path={`${basePath}/migration-compte/inscription`}
              signInUrl={`${basePath}/migration-compte`}
              forceRedirectUrl={`${basePath}/migration-compte`}
              fallbackRedirectUrl={`${basePath}/migration-compte`}
            />
            <p className="auth-switch auth-legacy">Vous avez déjà un compte ? <Link href="/migration-compte">Se connecter</Link></p>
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
      localization={fiFI}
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
