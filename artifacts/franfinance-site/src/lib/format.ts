import type { ApplicationStatus } from '@workspace/api-client-react';

export const eur = new Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR' });
export const num = new Intl.NumberFormat('fi-FI');
export const fmtDate = (s: string) => new Date(s).toLocaleDateString('fi-FI', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const fmtDateTime = (s: string) => new Date(s).toLocaleString('fi-FI', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const fmtSize = (n: number) => (n > 1048576 ? `${num.format(n / 1048576)} Mt` : `${num.format(Math.max(1, Math.round(n / 1024)))} kt`);

export const STATUS: Record<ApplicationStatus, { label: string; tone: string; client: string }> = {
  draft: { label: "Luonnos", tone: 'draft', client: "Luonnoksesi on tallennettu. Sitä ei lähetetä ennen kuin annat siihen luvan." },
  submitted: { label: "Lähetetty", tone: 'info', client: "Hakemuksesi on lähetetty tiimille. Se käsitellään pian." },
  review: { label: "Käsittelyssä", tone: 'info', client: "Tiimin jäsen käsittelee hakemustasi." },
  documents_requested: { label: 'Lisäasiakirjoja pyydetty', tone: 'warn', client: 'Tiimi tarvitsee lisäasiakirjoja. Tarkista viestit ja lataa ne alle.' },
  approved: { label: 'Myönteinen arvio', tone: 'ok', client: 'Tiimi on antanut hakemuksestasi myönteisen arvion. Tämä ei ole luottosopimus: mitään summaa ei makseta eikä sitoumusta synny tässä vaiheessa.' },
  rejected: { label: 'Hylätty', tone: 'bad', client: 'Hakemustasi ei ole hyväksytty. Katso lisätiedot viesteistä.' },
  cancelled: { label: 'Peruutettu', tone: 'muted', client: 'Tämä hakemus on peruutettu.' },
};
export const STATUS_ORDER: ApplicationStatus[] = ['draft', 'submitted', 'review', 'documents_requested', 'approved', 'rejected', 'cancelled'];
export const CLOSED: ApplicationStatus[] = ['approved', 'rejected', 'cancelled'];

export function errStatus(e: unknown): number | undefined {
  return (e as { status?: number } | null)?.status;
}
export function errMsg(e: unknown, fallback = 'Tapahtui virhe. Yritä uudelleen.'): string {
  const s = errStatus(e);
  if (s === 401) return 'Istuntosi on vanhentunut. Kirjaudu uudelleen jatkaaksesi.';
  if (s === 403) return 'Sinulla ei ole tarvittavia oikeuksia tähän toimintoon.';
  if (s === 404) return 'Kohdetta ei löydy tai siihen ei ole pääsyä.';
  const d = (e as { data?: unknown } | null)?.data;
  if (d && typeof d === 'object') {
    const m = (d as { error?: unknown; message?: unknown }).error ?? (d as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return fallback;
}

export const KIND_LABEL: Record<string, string> = {
  page: 'Sivu', post: 'Artikkeli', faq: 'UKK', questions: 'Kysymykset', glossary: 'Sanasto', category: 'Aihealue',
};
