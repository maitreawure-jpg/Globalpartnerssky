import type { ApplicationStatus } from '@workspace/api-client-react';

export const eur = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
export const num = new Intl.NumberFormat('it-IT');
export const fmtDate = (s: string) => new Date(s).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const fmtDateTime = (s: string) => new Date(s).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const fmtSize = (n: number) => (n > 1048576 ? `${num.format(n / 1048576)} MB` : `${num.format(Math.max(1, Math.round(n / 1024)))} KB`);

export const STATUS: Record<ApplicationStatus, { label: string; tone: string; client: string }> = {
  draft: { label: "Bozza", tone: 'draft', client: "La bozza è stata salvata. Non verrà inviata finché non darai il consenso." },
  submitted: { label: "Inviata", tone: 'info', client: "La richiesta è stata inviata al team. Verrà esaminata a breve." },
  review: { label: "In valutazione", tone: 'info', client: "Un membro del team sta esaminando la richiesta." },
  documents_requested: { label: 'Documenti aggiuntivi richiesti', tone: 'warn', client: 'Il team ha bisogno di altri documenti. Controlla i messaggi e caricali qui sotto.' },
  approved: { label: 'Valutazione positiva', tone: 'ok', client: 'Il team ha valutato positivamente la richiesta. Non è un contratto di credito: in questa fase non viene erogata alcuna somma né assunto alcun impegno.' },
  rejected: { label: 'Non approvata', tone: 'bad', client: 'La richiesta non è stata approvata. Consulta i messaggi per ulteriori informazioni.' },
  cancelled: { label: 'Annullata', tone: 'muted', client: 'La richiesta è stata annullata.' },
};
export const STATUS_ORDER: ApplicationStatus[] = ['draft', 'submitted', 'review', 'documents_requested', 'approved', 'rejected', 'cancelled'];
export const CLOSED: ApplicationStatus[] = ['approved', 'rejected', 'cancelled'];

export function errStatus(e: unknown): number | undefined {
  return (e as { status?: number } | null)?.status;
}
export function errMsg(e: unknown, fallback = 'Si è verificato un errore. Riprova.'): string {
  const s = errStatus(e);
  if (s === 401) return 'La sessione è scaduta. Accedi di nuovo per continuare.';
  if (s === 403) return 'Non disponi delle autorizzazioni necessarie per questa operazione.';
  if (s === 404) return 'Elemento non trovato o accesso non disponibile.';
  const d = (e as { data?: unknown } | null)?.data;
  if (d && typeof d === 'object') {
    const m = (d as { error?: unknown; message?: unknown }).error ?? (d as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return fallback;
}

export const KIND_LABEL: Record<string, string> = {
  page: 'Pagina', post: 'Articolo', faq: 'FAQ', questions: 'Domande', glossary: 'Glossario', category: 'Categoria',
};
