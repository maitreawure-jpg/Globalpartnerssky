import { useLocation } from 'wouter';
import { Link } from 'wouter';
import { MessageSquareText, PhoneCall, Scale, MailX, ShieldCheck, Clock3, FileText } from 'lucide-react';
import type { InquiryInputKind } from '@workspace/api-client-react';
import { useGetContentPage } from '@workspace/api-client-react';
import { InquiryForm } from '@/components/InquiryForm';
import { useMeta } from '@/lib/meta';

const CONF: Record<'contact' | 'callback' | 'complaint' | 'unsubscribe', { eyebrow: string; title: string; intro: string; Icon: typeof PhoneCall; points: string[] }> = {
  contact: {
    eyebrow: 'Nous écrire', title: 'Une question ? Écrivez à l’équipe.', Icon: MessageSquareText,
    intro: 'Pour une question générale sur nos guides ou sur une demande à préparer. Si vous avez déjà un dossier, utilisez plutôt la messagerie de votre espace client : votre échange y reste rattaché.',
    points: ['Message enregistré avec une référence', 'Traité par ordre d’arrivée par l’équipe', 'Ne transmettez ni identifiants ni coordonnées bancaires'],
  },
  callback: {
    eyebrow: 'Être rappelé', title: 'Demander à être rappelé par un conseiller Globalpartnersky.', Icon: PhoneCall,
    intro: 'Cette ancienne adresse est désormais gérée par Globalpartnersky, sans lien avec un autre établissement. Laissez votre numéro et vos disponibilités : un membre de l’équipe vous rappellera dès qu’il prendra en charge votre demande.',
    points: ['Le rappel n’est pas immédiat ni automatique', 'Indiquez vos créneaux de disponibilité', 'Un appel ne vaut jamais accord de crédit'],
  },
  complaint: {
    eyebrow: 'Réclamations', title: 'Signaler un désaccord ou un problème.', Icon: Scale,
    intro: 'Décrivez la situation de façon factuelle, avec la référence de votre dossier si vous en avez une. Votre réclamation est enregistrée et suivie dans une file dédiée par l’équipe.',
    points: ['Référence remise dès l’enregistrement', 'Mentionnez dates et référence de dossier', 'Suivi interne jusqu’à clôture'],
  },
  unsubscribe: {
    eyebrow: 'Désinscription', title: 'Ne plus recevoir nos communications.', Icon: MailX,
    intro: 'Indiquez l’adresse concernée. Votre demande de désinscription est enregistrée et traitée par l’équipe ; elle ne supprime pas un dossier de crédit en cours, que vous pouvez gérer depuis votre espace client.',
    points: ['Demande enregistrée avec une référence', 'Traitement manuel par l’équipe', 'Vos dossiers restent consultables'],
  },
};

export default function InquiryPage({ kind }: { kind: keyof typeof CONF }) {
  const [loc] = useLocation();
  const c = CONF[kind];
  useMeta(`${c.eyebrow} — Globalpartnersky`, c.intro);
  const path = loc.endsWith('/') ? loc : `${loc}/`;
  const page = useGetContentPage({ path }, { query: { retry: false, queryKey: ['/api/content/page', { path }] } });
  const { Icon } = c;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><Icon size={15} aria-hidden="true" /> {c.eyebrow}</span>
          <h1>{c.title}</h1>
          <p>{c.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container two-col">
          <div>
            <InquiryForm kind={kind as InquiryInputKind} />
          </div>
          <aside className="side-stack">
            <div className="side-card">
              <h3>Ce qui se passe ensuite</h3>
              <ul className="ticks">{c.points.map((p, i) => <li key={p}>{[<ShieldCheck key="a" size={17} />, <Clock3 key="b" size={17} />, <FileText key="c" size={17} />][i]}{p}</li>)}</ul>
            </div>
            <div className="side-card navy-card">
              <h3>Vous avez un projet de financement ?</h3>
              <p>Préparez votre demande dans votre espace : brouillon enregistré, pièces privées, suivi en ligne.</p>
              <Link href="/demande-credit" className="button button-red sm">Préparer ma demande</Link>
            </div>
            {page.data && page.data.sections.length > 0 && (
              <div className="side-card">
                {page.data.sections.slice(0, 3).map((s) => (
                  <div key={s.heading} className="side-sec"><h4>{s.heading}</h4><p>{s.text}</p></div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
