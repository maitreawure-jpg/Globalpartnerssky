import type { ApplicationStatus } from '@workspace/api-client-react';

export const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const num = new Intl.NumberFormat('fr-FR');
export const fmtDate = (s: string) => new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const fmtDateTime = (s: string) => new Date(s).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
export const fmtSize = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);

export const STATUS: Record<ApplicationStatus, { label: string; tone: string; client: string }> = {
  draft: { label: 'Brouillon', tone: 'draft', client: 'Votre brouillon est enregistré. Il n’est pas transmis tant que vous ne l’envoyez pas.' },
  submitted: { label: 'Envoyée', tone: 'info', client: 'Votre demande a été transmise à l’équipe. Elle sera prise en charge prochainement.' },
  review: { label: 'En étude', tone: 'info', client: 'Un membre de l’équipe étudie votre demande.' },
  documents_requested: { label: 'Pièces demandées', tone: 'warn', client: 'L’équipe a besoin de pièces complémentaires. Consultez les messages et déposez-les ci-dessous.' },
  approved: { label: 'Avis favorable', tone: 'ok', client: 'L’équipe a rendu un avis favorable sur votre dossier. Ce n’est pas un contrat de crédit : aucune somme n’est versée et aucun engagement n’est conclu à ce stade.' },
  rejected: { label: 'Non retenue', tone: 'bad', client: 'Votre demande n’a pas été retenue. Consultez les messages pour plus d’informations.' },
  cancelled: { label: 'Annulée', tone: 'muted', client: 'Cette demande a été annulée.' },
};
export const STATUS_ORDER: ApplicationStatus[] = ['draft', 'submitted', 'review', 'documents_requested', 'approved', 'rejected', 'cancelled'];
export const CLOSED: ApplicationStatus[] = ['approved', 'rejected', 'cancelled'];

export function errStatus(e: unknown): number | undefined {
  return (e as { status?: number } | null)?.status;
}
export function errMsg(e: unknown, fallback = 'Une erreur est survenue. Réessayez.'): string {
  const s = errStatus(e);
  if (s === 401) return 'Votre session a expiré. Reconnectez-vous pour continuer.';
  if (s === 403) return 'Vous n’avez pas les droits nécessaires pour cette action.';
  if (s === 404) return 'Élément introuvable ou inaccessible.';
  const d = (e as { data?: unknown } | null)?.data;
  if (d && typeof d === 'object') {
    const m = (d as { error?: unknown; message?: unknown }).error ?? (d as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return fallback;
}

export const KIND_LABEL: Record<string, string> = {
  page: 'Page', post: 'Article', faq: 'FAQ', questions: 'Questions', glossary: 'Lexique', category: 'Rubrique',
};
