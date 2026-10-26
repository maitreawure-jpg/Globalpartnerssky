import { Link } from 'wouter';
import { ArrowRight, ArrowDownRight, ClipboardList, FolderLock, MessagesSquare, Calculator, ChevronRight, RefreshCcw, Umbrella, BookOpen, Compass } from 'lucide-react';
import { credits, creditHref, groups, img } from '@/data';
import { HashLink } from '@/components/HashLink';

const faq = [
  { q: 'Peut-on déposer une demande de crédit sur ce site ?', a: 'Oui. Depuis votre espace client, vous préparez une demande en quatre étapes, déposez vos justificatifs et l’envoyez à l’équipe Globalpartnersky qui l’étudie. L’envoi d’une demande et un éventuel avis favorable ne constituent ni une offre ni un contrat de crédit.' },
  { q: 'Qui peut voir mes informations ?', a: 'Vous seul, une fois connecté, et les membres autorisés de l’équipe chargée d’étudier votre dossier. Vos pièces sont stockées dans un espace privé et ne sont jamais accessibles par un lien public. Aucun identifiant bancaire n’est demandé.' },
  { q: 'Qu’est-ce que le TAEG ?', a: 'Le taux annuel effectif global regroupe intérêts et frais obligatoires. C’est l’indicateur légal pour comparer des offres de crédit à la consommation.' },
  { q: 'De combien de temps dispose-t-on pour se rétracter ?', a: 'Pour un crédit à la consommation, 14 jours calendaires à compter de la signature du contrat.' },
  { q: 'Le calculateur enregistre-t-il mes chiffres ?', a: 'Non. Le calcul est réalisé dans votre navigateur ; rien n’est transmis ni conservé. Seule une demande que vous enregistrez dans votre espace est conservée.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-wrap">
          <div className="hero-copy reveal">
            <span className="eyebrow">Crédit à la consommation, en clair</span>
            <h1>Comprendre son crédit, puis <em>déposer</em> sa demande.</h1>
            <p>Globalpartnersky décrypte onze solutions de crédit, puis vous permet de préparer votre demande, de déposer vos justificatifs et de suivre son étude par notre équipe, depuis un espace sécurisé.</p>
            <div className="hero-actions">
              <Link href="/demande-credit" className="button button-red" data-testid="link-apply-hero">Préparer ma demande <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-ghost" data-testid="link-simulation-hero">Estimer une mensualité <Calculator size={17} aria-hidden="true" /></Link>
              <HashLink id="solutions" className="button button-ghost">Explorer les crédits <ArrowDownRight size={17} aria-hidden="true" /></HashLink>
            </div>
            <p className="hero-note">Une demande étudiée n’est ni une offre ni un accord de financement. Aucun identifiant bancaire demandé.</p>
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
            <span className="eyebrow">Comment se passe une demande</span>
            <h2 id="m-t">Un dossier clair, suivi par des personnes.</h2>
            <p>Vous préparez votre demande à votre rythme, l’équipe Globalpartnersky l’étudie et vous répond par écrit dans votre espace. Chaque étape est visible dans l’historique du dossier.</p>
            <Link href="/demande-credit" className="button button-red">Commencer ma demande <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ol className="method-list">
            <li><ClipboardList size={26} aria-hidden="true" /><div><h3>1. Vous préparez</h3><p>Projet, montant, durée, budget : un brouillon enregistré, modifiable jusqu’à l’envoi.</p></div></li>
            <li><FolderLock size={26} aria-hidden="true" /><div><h3>2. Vous déposez vos pièces</h3><p>PDF ou photos, dans un espace privé accessible à vous et à l’équipe seulement.</p></div></li>
            <li><MessagesSquare size={26} aria-hidden="true" /><div><h3>3. L’équipe étudie et vous répond</h3><p>Questions, pièces complémentaires, avis : tout passe par la messagerie du dossier. Un avis favorable n’est pas un contrat de crédit.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="section tint" aria-labelledby="rub-t">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow red">Au-delà du prêt</span><h2 id="rub-t">Toutes nos rubriques.</h2></div><p>Regrouper ses crédits, s’assurer, apprendre, organiser un projet : des contenus détaillés pour chaque situation.</p></div>
          <div className="rub-grid">
            {[
              { href: '/rachat-credit/', t: 'Rachat de crédit', d: 'Regrouper plusieurs crédits en une mensualité : conditions, coût, limites.', I: RefreshCcw },
              { href: '/assurances/', t: 'Assurances', d: 'Assurance emprunteur et garanties : comprendre avant de souscrire, poser vos questions.', I: Umbrella },
              { href: '/guides/', t: 'Guides', d: 'Articles pratiques, lexique et questions fréquentes sur le crédit.', I: BookOpen },
              { href: '/vos-projets/', t: 'Vos projets', d: 'Auto, travaux, études, événements : préparer chaque projet étape par étape.', I: Compass },
            ].map(({ href, t, d, I }) => (
              <Link key={href} href={href} className="rub-card" data-testid={`card-rubrique-${href.replace(/\//g, '')}`}>
                <I size={28} strokeWidth={1.6} aria-hidden="true" /><strong>{t}</strong><span>{d}</span><span className="sol-more">Découvrir <ChevronRight size={15} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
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
