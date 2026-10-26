import { Link } from 'wouter';
import { ArrowRight, ArrowDownRight, BookOpenCheck, Scale, ShieldCheck, Calculator, ChevronRight } from 'lucide-react';
import { credits, creditHref, groups, img } from '@/data';
import { HashLink } from '@/components/HashLink';

const faq = [
  { q: 'Peut-on demander un crédit sur ce site ?', a: 'Ce site présente des informations et un calculateur pédagogique ; aucune demande de crédit n’y est transmise. Pour une offre de financement, vérifiez le statut et les conditions du professionnel que vous consultez.' },
  { q: 'Qu’est-ce que le TAEG ?', a: 'Le taux annuel effectif global regroupe intérêts et frais obligatoires. C’est l’indicateur légal pour comparer des offres de crédit à la consommation.' },
  { q: 'De combien de temps dispose-t-on pour se rétracter ?', a: 'Pour un crédit à la consommation, 14 jours calendaires à compter de la signature du contrat.' },
  { q: 'Le calculateur enregistre-t-il mes chiffres ?', a: 'Non. Le calcul est réalisé dans votre navigateur ; rien n’est transmis ni conservé.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-wrap">
          <div className="hero-copy reveal">
            <span className="eyebrow">Information crédit, en clair</span>
            <h1>Comprendre son crédit <em>avant</em> de le signer.</h1>
            <p>Globalpartnersky décrypte onze solutions et usages du crédit à la consommation en France : à quoi ils servent, les coûts à comparer et les questions à poser avant de vous engager.</p>
            <div className="hero-actions">
              <Link href="/simulation" className="button button-red" data-testid="link-simulation-hero">Estimer une mensualité <Calculator size={17} aria-hidden="true" /></Link>
              <HashLink id="solutions" className="button button-ghost">Explorer les crédits <ArrowDownRight size={17} aria-hidden="true" /></HashLink>
            </div>
            <p className="hero-note">Informations et simulations pédagogiques. Aucune demande de crédit sur ce site.</p>
          </div>
          <figure className="hero-visual reveal d2">
            <img src={img('projet-personnel.jpg')} alt="Un couple prépare son projet à la maison" />
            <figcaption><strong>11 guides</strong><span>une famille de crédit par page</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="section" id="solutions" aria-labelledby="sol-t">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow red">Nos solutions décryptées</span><h2 id="sol-t">Un guide pour chaque projet.</h2></div>
            <p>Choisissez votre situation : chaque page détaille les usages, les points de vigilance et un conseil concret.</p>
          </div>
          {groups.map((g) => (
            <div key={g.id} className="sol-group">
              <h3 className="group-title">{g.title}</h3>
              <div className="sol-grid">
                {credits.filter((c) => c.group === g.id).map(({ slug, label, Icon, kicker }) => (
                  <Link key={slug} href={creditHref(slug)} className="sol-card" data-testid={`card-${slug}`}>
                    <span className="sol-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                    <span className="sol-kicker">{kicker}</span>
                    <strong>{label}</strong>
                    <span className="sol-more">Lire le guide <ChevronRight size={15} aria-hidden="true" /></span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section navy" id="methode" aria-labelledby="m-t">
        <div className="container method">
          <div>
            <span className="eyebrow">Notre méthode</span>
            <h2 id="m-t">Expliquer, jamais vendre.</h2>
            <p>Ces guides vous aident à poser les bonnes questions et à comparer les conditions d’un financement. Le calculateur permet de tester une hypothèse sans transmettre de dossier.</p>
          </div>
          <ol className="method-list">
            <li><BookOpenCheck size={26} aria-hidden="true" /><div><h3>Des définitions exactes</h3><p>TAEG, prêt affecté, rétractation : chaque notion expliquée sans jargon.</p></div></li>
            <li><Scale size={26} aria-hidden="true" /><div><h3>Des comparaisons honnêtes</h3><p>Les avantages et les limites de chaque formule, côte à côte.</p></div></li>
            <li><ShieldCheck size={26} aria-hidden="true" /><div><h3>Aucune donnée bancaire demandée</h3><p>Pas de compte à ouvrir ni de dossier de crédit à transmettre.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="section" id="reperes" aria-labelledby="r-t">
        <div className="container split">
          <img className="split-img" src={img('travaux-interieur.jpg')} alt="Intérieur lumineux en rénovation" />
          <div>
            <span className="eyebrow red">Repères essentiels</span>
            <h2 id="r-t">Trois réflexes avant toute signature.</h2>
            <dl className="reperes">
              <div><dt>01</dt><dd><b>Comparer le TAEG</b>, pas le taux nominal ni la seule mensualité.</dd></div>
              <div><dt>02</dt><dd><b>Calculer son reste à vivre</b> après toutes les charges fixes.</dd></div>
              <div><dt>03</dt><dd><b>Lire la fiche d’information précontractuelle</b> remise obligatoirement par le prêteur.</dd></div>
            </dl>
            <Link href="/simulation" className="button button-red">Tester une hypothèse <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="section tint" id="questions" aria-labelledby="q-t">
        <div className="container narrow">
          <span className="eyebrow red">Questions fréquentes</span>
          <h2 id="q-t">Ce qu’on nous demande souvent.</h2>
          <div className="faq">
            {faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </section>
    </>
  );
}
