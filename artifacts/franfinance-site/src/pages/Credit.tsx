import { Link, useParams } from 'wouter';
import { ArrowRight, CheckCircle2, Lightbulb, ChevronRight } from 'lucide-react';
import { credits, creditHref, getCredit, img } from '@/data';
import ContentRoute from '@/pages/ContentRoute';
import { useMeta } from '@/lib/meta';

export default function CreditPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const c = getCredit(slug);
  useMeta(c ? `${c.label} — Guide Globalpartnersky` : 'Page introuvable — Globalpartnersky', c?.intro);
  if (!c) return <ContentRoute />;
  const { Icon } = c;
  const related = credits.filter((x) => x.group === c.group && x.slug !== c.slug).slice(0, 3);
  return (
    <>
      <section className="credit-hero">
        <div className="container credit-hero-grid">
          <div className="reveal">
            <nav className="crumbs" aria-label="Fil d’Ariane"><Link href="/">Accueil</Link><ChevronRight size={13} /><span>{c.label}</span></nav>
            <span className="eyebrow"><Icon size={15} aria-hidden="true" /> {c.kicker}</span>
            <h1>{c.title}</h1>
            <p>{c.intro}</p>
            <div className="hero-actions">
              <Link href={`/demande-credit?produit=${c.slug}`} className="button button-red" data-testid="link-apply-credit">Préparer ma demande <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-ghost">Estimer une mensualité</Link>
            </div>
          </div>
          <img className="credit-img reveal d2" src={img(c.image)} alt={c.imageAlt} />
        </div>
      </section>
      <section className="section">
        <div className="container credit-body">
          <div>
            <h2>À quoi peut-il servir ?</h2>
            <ul className="uses">{c.uses.map((u) => <li key={u}><CheckCircle2 size={20} aria-hidden="true" />{u}</li>)}</ul>
            <h2>Les questions à se poser</h2>
            <div className="faq">{c.questions.map((q) => <details key={q.q} open><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>
          </div>
          <aside className="tip">
            <Lightbulb size={26} aria-hidden="true" />
            <h3>Le conseil</h3>
            <p>{c.tip}</p>
            <small>Contenu d’information générale, non contractuel. Une demande déposée est étudiée par l’équipe Globalpartnersky ; ni son envoi ni un avis favorable ne valent offre de crédit.</small>
            <Link href={`/demande-credit?produit=${c.slug}`} className="side-link dark">Préparer ma demande <ArrowRight size={14} aria-hidden="true" /></Link>
          </aside>
        </div>
      </section>
      <section className="section tint">
        <div className="container">
          <h2 className="group-title">Dans la même famille</h2>
          <div className="sol-grid">
            {related.map(({ slug, label, Icon: I, kicker }) => (
              <Link key={slug} href={creditHref(slug)} className="sol-card">
                <span className="sol-icon"><I size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                <span className="sol-kicker">{kicker}</span><strong>{label}</strong>
                <span className="sol-more">Lire le guide <ChevronRight size={15} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
