import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { Search, FolderOpen, ArrowRight, RefreshCw } from 'lucide-react';
import { useGetTeamSummary, useListApplications, getGetTeamSummaryQueryKey, getListApplicationsQueryKey, type Profile, type ListApplicationsParams } from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { Skel, ErrorState, Empty } from '@/components/States';
import { StatusBadge } from '@/components/CaseParts';
import { TeamShell } from '@/pages/team/TeamShell';
import { STATUS, STATUS_ORDER, eur, fmtDateTime, num } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function TeamOverview() {
  useMeta("Tiimi · Hakemukset — Globalpartnersky");
  return <Protected level="staff">{(me) => <Overview me={me} />}</Protected>;
}

function Overview({ me }: { me: Profile }) {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const t = useRef<number | undefined>(undefined);
  useEffect(() => { window.clearTimeout(t.current); t.current = window.setTimeout(() => setTerm(q.trim()), 300); return () => window.clearTimeout(t.current); }, [q]);

  const summary = useGetTeamSummary({ query: { queryKey: getGetTeamSummaryQueryKey(), refetchInterval: 30_000 } });
  const params: ListApplicationsParams = { ...(status ? { status } : {}), ...(term ? { q: term } : {}) };
  const list = useListApplications(params, { query: { queryKey: getListApplicationsQueryKey(params), refetchInterval: 30_000, placeholderData: (p) => p } });
  const s = summary.data;

  const kpis = s ? [
    { k: 'Dossiers', v: num.format(s.total), f: '' },
    { k: "Käsiteltävät", v: num.format(s.submitted), f: 'submitted', hot: s.submitted > 0 },
    { k: "Tarkistettavana", v: num.format(s.review), f: 'review' },
    { k: "Liitteitä pyydetty", v: num.format(s.documentsRequested), f: 'documents_requested' },
    { k: "Myönteiset lausunnot", v: num.format(s.approved), f: 'approved' },
    { k: "Haettu summa", v: eur.format(s.amount), f: null },
  ] : [];

  return (
    <TeamShell me={me} title="Hakemukset" sub="Kaikki asiakashakemukset. Automaattinen päivitys 30 sekunnin välein."
      actions={<button type="button" className="btn-line" onClick={() => { summary.refetch(); list.refetch(); }} data-testid="button-refresh"><RefreshCw size={15} className={list.isFetching ? 'spin' : ''} /> Päivitä</button>}>
      {summary.isLoading ? <div className="kpis">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="kpi"><Skel lines={2} /></div>)}</div>
        : summary.isError ? <ErrorState error={summary.error} onRetry={() => summary.refetch()} title="Mittarit eivät saatavilla" />
        : (
          <div className="kpis" data-testid="team-summary">
            {kpis.map((x) => (
              x.f === null
                ? <div key={x.k} className="kpi wide"><span>{x.k}</span><strong>{x.v}</strong></div>
                : <button key={x.k} type="button" className={`kpi${status === x.f ? ' is-on' : ''}${x.hot ? ' hot' : ''}`} onClick={() => setStatus(x.f)} data-testid={`kpi-${x.f || 'all'}`}><span>{x.k}</span><strong>{x.v}</strong></button>
            ))}
            <Link href="/equipe/messages" className="kpi link"><span>Saapuvat hakemukset</span><strong>{num.format(s!.inquiries)}</strong></Link>
          </div>
        )}

      <div className="toolbar">
        <label className="inline-search grow"><Search size={17} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Viite, nimi, sähköposti, projekti…" aria-label="Etsi hakemusta" data-testid="input-team-search" /></label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Suodata tilan mukaan" data-testid="select-status-filter">
          <option value="">Kaikki tilat</option>
          {STATUS_ORDER.map((st) => <option key={st} value={st}>{STATUS[st].label}</option>)}
        </select>
      </div>

      {list.isLoading ? <Skel lines={6} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
        : (list.data ?? []).length === 0 ? <Empty icon={<FolderOpen size={22} />} title={term || status ? "Ei vastaavia hakemuksia" : "Ei hakemuksia tällä hetkellä"}>{term || status ? "Muuta hakua tai suodatinta." : "Asiakkaiden toimittamat hakemukset näkyvät täällä."}</Empty>
        : (
          <div className="table-wrap">
            <table className="tbl" data-testid="table-applications">
              <thead><tr><th>Viite</th><th>Asiakas</th><th>Projekti</th><th className="r">Summa</th><th>Tila</th><th>Päivitetty</th><th><span className="sr">Avaa</span></th></tr></thead>
              <tbody>
                {list.data!.map((a) => (
                  <tr key={a.id} data-testid={`row-application-${a.id}`}>
                    <td className="mono">{a.reference}</td>
                    <td><strong>{a.applicantName || `${a.firstName} ${a.lastName ?? ''}`.trim()}</strong><small>{a.email}</small></td>
                    <td>{a.product}{a.months != null && <small>{a.months} kk</small>}</td>
                    <td className="r mono">{eur.format(a.amount)}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td><small>{fmtDateTime(a.updatedAt)}</small></td>
                    <td><Link href={`/equipe/dossiers/${a.id}`} className="mini-link strong" data-testid={`link-team-open-${a.id}`}>Avaa<ArrowRight size={14} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </TeamShell>
  );
}
