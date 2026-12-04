import { useState, type FormEvent } from 'react';
import { useLocation, useSearch } from 'wouter';
import { Search as SearchIcon } from 'lucide-react';
import { useListContent, getListContentQueryKey, type ListContentParams } from '@workspace/api-client-react';
import { CardGrid, Pager } from '@/pages/ContentRoute';
import { Skel, ErrorState, Empty } from '@/components/States';
import { KIND_LABEL } from '@/lib/format';
import { useMeta } from '@/lib/meta';

const KINDS = ['', 'page', 'post', 'faq', 'questions', 'glossary', 'category'];

export default function SearchPage() {
  useMeta("Cerca — Globalpartnersky");
  const search = useSearch();
  const [, nav] = useLocation();
  const sp = new URLSearchParams(search);
  const term = sp.get('q') ?? '';
  const kind = sp.get('kind') ?? '';
  const prefix = sp.get('prefix') ?? '';
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const [q, setQ] = useState(term);

  const go = (next: Record<string, string | number>) => {
    const p = new URLSearchParams(search);
    Object.entries(next).forEach(([k, v]) => (v === '' || v === 1 && k === 'page' ? p.delete(k) : p.set(k, String(v))));
    nav(`/recherche?${p.toString()}`);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); go({ q: q.trim(), page: 1 }); };

  const params: ListContentParams = { ...(term ? { q: term } : {}), ...(kind ? { kind } : {}), ...(prefix ? { prefix } : {}), page, limit: 15 };
  const list = useListContent(params, { query: { queryKey: getListContentQueryKey(params), placeholderData: (prev) => prev } });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><SearchIcon size={15} aria-hidden="true" /> Cerca</span>
          <h1>Trova una risposta.</h1>
          <form className="hero-search" role="search" onSubmit={submit}>
            <SearchIcon size={18} aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="TAEG, consolidamento dei crediti, assicurazione sul prestito…" aria-label="Cerca nel sito" data-testid="input-site-search" autoFocus />
            <button type="submit" data-testid="button-site-search">Cerca</button>
          </form>
          {prefix && <p className="meta-line">Argomento: {prefix} <button type="button" className="chip-x" onClick={() => go({ prefix: '', page: 1 })}>rimuovi</button></p>}
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="chips" role="group" aria-label="Tipo di contenuto">
            {KINDS.map((k) => (
              <button key={k || 'all'} type="button" className={`chip${kind === k ? ' is-on' : ''}`} aria-pressed={kind === k} onClick={() => go({ kind: k, page: 1 })} data-testid={`chip-kind-${k || 'all'}`}>
                {k ? KIND_LABEL[k] : 'Tutti'}
              </button>
            ))}
          </div>
          {list.data && <p className="count" data-testid="text-result-count">{list.data.total} {list.data.total === 1 ? 'risultato' : 'risultati'}{term ? ` per “${term}”` : ''}</p>}
          {list.isLoading ? <Skel lines={6} /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
            : (list.data?.items.length ?? 0) === 0 ? <Empty icon={<SearchIcon size={22} />} title="Nessun risultato">Prova un termine di ricerca più generico oppure esplora le altre sezioni del servizio.</Empty>
            : <CardGrid items={list.data!.items} />}
          <Pager page={page} pages={list.data?.pages ?? 1} onPage={(n) => go({ page: n })} />
        </div>
      </section>
    </>
  );
}
