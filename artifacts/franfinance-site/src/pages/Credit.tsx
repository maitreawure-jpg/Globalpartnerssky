import { Link, useParams } from 'wouter';
import { ArrowRight, CheckCircle2, Lightbulb, ChevronRight } from 'lucide-react';
import { credits, creditHref, getCredit, img } from '@/data';
import ContentRoute from '@/pages/ContentRoute';
import { useMeta } from '@/lib/meta';

export default function CreditPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const c = getCredit(slug);
  useMeta(c ? `${c.label} — Globalpartnersky` : "Pagina non trovata — Globalpartnersky", c?.intro);
  if (!c) return <ContentRoute />;
  const { Icon } = c;
  const related = credits.filter((x) => x.group === c.group && x.slug !== c.slug).slice(0, 3);
  return (
    <>
      <section className="credit-hero">
        <div className="container credit-hero-grid">
          <div className="reveal">
            <nav className="crumbs" aria-label="Percorso di navigazione"><Link href="/">Home</Link><ChevronRight size={13} /><span>{c.label}</span></nav>
            <span className="eyebrow"><Icon size={15} aria-hidden="true" /> {c.kicker}</span>
            <h1>{c.title}</h1>
            <p>{c.intro}</p>
            <div className="hero-actions">
              <Link href={`/demande-credit?produit=${c.slug}`} className="button button-red" data-testid="link-apply-credit">Invia una richiesta<ArrowRight size={16} aria-hidden="true" /></Link>
              <Link href="/simulation" className="button button-ghost">Stima la rata mensile</Link>
            </div>
          </div>
          <img className="credit-img reveal d2" src={img(c.image)} alt={c.imageAlt} />
        </div>
      </section>
      <section className="section">
        <div className="container credit-body">
          <div>
            <h2>Per cosa si può usare?</h2>
            <ul className="uses">{c.uses.map((u) => <li key={u}><CheckCircle2 size={20} aria-hidden="true" />{u}</li>)}</ul>
            <h2>Domande da considerare</h2>
            <div className="faq">{c.questions.map((q) => <details key={q.q} open><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>
          </div>
          <aside className="tip">
            <Lightbulb size={26} aria-hidden="true" />
            <h3>Consiglio</h3>
            <p>{c.tip}</p>
            <small>Informazioni generali, non contrattuali. Una richiesta di contatto non è un'offerta di credito.</small>
            <Link href={`/demande-credit?produit=${c.slug}`} className="side-link dark">Invia una richiesta<ArrowRight size={14} aria-hidden="true" /></Link>
          </aside>
        </div>
      </section>
      <section className="section tint">
        <div className="container">
          <h2 className="group-title">Potrebbero interessarti anche</h2>
          <div className="sol-grid">
            {related.map(({ slug, label, Icon: I, kicker }) => (
              <Link key={slug} href={creditHref(slug)} className="sol-card">
                <span className="sol-icon"><I size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                <span className="sol-kicker">{kicker}</span><strong>{label}</strong>
                <span className="sol-more">Leggi la guida<ChevronRight size={15} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
