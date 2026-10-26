import { Route, Router, Switch } from 'wouter';
import { Layout } from '@/components/Layout';
import Home from '@/pages/Home';
import CreditPage from '@/pages/Credit';
import Simulation from '@/pages/Simulation';
import NotFound from '@/pages/not-found';
import { useMeta } from '@/lib/meta';

function HomeRoute() {
  useMeta('Globalpartnersky — Comprendre son crédit avant de le signer', 'Guides indépendants sur le crédit à la consommation en France et calculateur pédagogique de mensualité.');
  return <Home />;
}

function App() {
  return (
    <Router base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Layout>
        <Switch>
          <Route path="/" component={HomeRoute} />
          <Route path="/simulation" component={Simulation} />
          <Route path="/simulation/" component={Simulation} />
          <Route path="/solutions-credits/:slug/" component={CreditPage} />
          <Route path="/solutions-credits/:slug" component={CreditPage} />
          <Route component={NotFound} />
        </Switch>
      </Layout>
    </Router>
  );
}

export default App;
