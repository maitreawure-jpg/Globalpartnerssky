import { useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Download, FileUp, Lock, MessageSquare, Paperclip, Send, Trash2, CircleDot, Loader2 } from 'lucide-react';
import {
  useAddApplicationMessage, useRequestDocumentUpload, useCompleteDocumentUpload, useDeleteDocument, getApplication,
  getGetApplicationQueryKey, getDownloadDocumentUrl, getListApplicationsQueryKey,
  type ApplicationStatus, type CaseDocument, type CaseEvent, type CaseMessage, type DocumentInputContentType,
} from '@workspace/api-client-react';
import { STATUS, errMsg, fmtDateTime, fmtSize } from '@/lib/format';
import { Empty } from '@/components/States';

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const s = STATUS[status];
  return <span className={`badge tone-${s.tone}`} data-testid={`status-${status}`}>{s.label}</span>;
}

export function useRefreshCase(id: string) {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: getGetApplicationQueryKey(id) });
    qc.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
  };
}

export function Timeline({ events }: { events: CaseEvent[] }) {
  if (!events.length) return <p className="fine">Ei tapahtumia tällä hetkellä.</p>;
  const sorted = events.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <ol className="timeline" data-testid="list-timeline">
      {sorted.map((e, i) => (
        <li key={e.id} className={i === 0 ? 'is-last' : ''}>
          <CircleDot size={14} aria-hidden="true" />
          <div><strong>{e.label}</strong><time dateTime={e.createdAt}>{fmtDateTime(e.createdAt)}</time></div>
        </li>
      ))}
    </ol>
  );
}

export function Messages({ appId, messages, staff, canWrite }: { appId: string; messages: CaseMessage[]; staff: boolean; canWrite: boolean }) {
  const visible = staff ? messages : messages.filter((m) => !m.internal);
  const [text, setText] = useState('');
  const [internal, setInternal] = useState(false);
  const [checking, setChecking] = useState(false);
  const [sent, setSent] = useState(false);
  const retry = useRef<{ signature: string; key: string } | null>(null);
  const add = useAddApplicationMessage();
  const refresh = useRefreshCase(appId);
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || checking || add.isPending) return;
    const isInternal = staff ? internal : false;
    const signature = JSON.stringify([t, isInternal]);
    if (retry.current?.signature !== signature) retry.current = { signature, key: crypto.randomUUID() };
    const key = retry.current.key;
    setSent(false);
    const confirmed = () => {
      setText(''); retry.current = null; setSent(true); add.reset(); refresh();
    };
    try {
      await add.mutateAsync({ id: appId, data: { text: t, internal: isInternal, clientMessageId: key } });
      confirmed();
    } catch {
      setChecking(true);
      try {
        // The response can be lost after a successful write. Check its stable
        // key, and reuse that key for any retry rather than posting duplicates.
        const latest = await getApplication(appId);
        if (latest.messages.some((m) => m.clientMessageId === key)) confirmed();
      } catch { /* Preserve the unsent/unconfirmed draft and its retry key. */ }
      finally { setChecking(false); }
    }
  };
  const sorted = visible.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return (
    <div className="msgs">
      {sorted.length === 0 ? (
        <Empty icon={<MessageSquare size={20} />} title="Ei viestejä">{staff ? "Kirjoita asiakkaalle tai jätä sisäinen muistiinpano." : "Esitä kysymyksesi tiimille tässä: vastaus ilmestyy tähän ketjuun."}</Empty>
      ) : (
        <ul className="msg-list" data-testid="list-messages">
          {sorted.map((m) => (
            <li key={m.id} className={`msg${m.internal ? ' is-internal' : ''}`} data-testid={`message-${m.id}`}>
              <div className="msg-head">
                <strong>{m.senderName}</strong>
                {m.internal && <span className="badge tone-internal"><Lock size={11} /> Sisäinen muistiinpano</span>}
                <time dateTime={m.createdAt}>{fmtDateTime(m.createdAt)}</time>
              </div>
              <p>{m.text}</p>
            </li>
          ))}
        </ul>
      )}
      {canWrite && (
        <form className={`msg-form${internal ? ' is-internal' : ''}`} onSubmit={send}>
          <label className="sr" htmlFor={`msg-${appId}`}>Viestisi</label>
          <textarea id={`msg-${appId}`} rows={3} maxLength={4000} value={text} disabled={add.isPending || checking} onChange={(e) => { setText(e.target.value); setSent(false); }}
            placeholder={staff ? (internal ? "Muistiinpano näkyy vain tiimille…" : "Viesti näkyy asiakkaalle…") : "Viestisi tiimille…"} data-testid="input-case-message" />
          <div className="msg-actions">
            {staff && (
              <label className="check sm"><input type="checkbox" checked={internal} disabled={add.isPending || checking} onChange={(e) => { setInternal(e.target.checked); setSent(false); }} data-testid="checkbox-internal" /><span><Lock size={13} /> Sisäinen muistiinpano (ei koskaan näy asiakkaalle)</span></label>
            )}
            <button type="submit" className="btn-solid" disabled={add.isPending || checking || !text.trim()} data-testid="button-send-message">
              {add.isPending || checking ? <Loader2 size={15} className="spin" /> : <Send size={15} />} {checking ? 'Tarkistetaan…' : 'Lähetä'}
            </button>
          </div>
          {sent && <p role="status" data-testid="text-message-sent">Viesti tallennettu.</p>}
          {add.isError && !checking && <p className="form-error" role="alert">{errMsg(add.error, "Tallennusta ei voitu vahvistaa. Voit yrittää uudelleen luomatta duplikaattia.")}</p>}
        </form>
      )}
    </div>
  );
}

const ACCEPT: DocumentInputContentType[] = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX = 10 * 1024 * 1024;
type Stage = 'idle' | 'request' | 'upload' | 'complete';
const STAGE_LABEL: Record<Stage, string> = { idle: '', request: "Valmistellaan lähetystä…", upload: "Lähetetään tiedostoa…", complete: 'Finalisation…' };

export function Documents({ appId, documents, canUpload, canDelete }: { appId: string; documents: CaseDocument[]; canUpload: boolean; canDelete: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>('idle');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const reqUp = useRequestDocumentUpload();
  const complete = useCompleteDocumentUpload();
  const del = useDeleteDocument();
  const refresh = useRefreshCase(appId);
  const uploaded = documents.filter((d) => d.status === 'uploaded');

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    if (!ACCEPT.includes(file.type as DocumentInputContentType)) { setError("Muotoa ei hyväksytä: vain PDF, JPEG tai PNG."); return; }
    if (file.size > MAX) { setError("Tiedosto on liian suuri: enintään 10 Mt."); return; }
    if (file.size < 1) { setError("Tiedosto on tyhjä."); return; }
    try {
      setStage('request');
      const { document, uploadUrl } = await reqUp.mutateAsync({ id: appId, data: { name: file.name.slice(0, 150), contentType: file.type as DocumentInputContentType, size: file.size } });
      setStage('upload');
      const res = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      if (!res.ok) throw new Error('upload');
      setStage('complete');
      await complete.mutateAsync({ id: document.id });
      refresh();
    } catch (e) {
      setError((e as Error).message === 'upload' ? "Tiedoston siirto epäonnistui. Tarkista yhteytesi ja yritä uudelleen." : errMsg(e, "Lähetys epäonnistui. Yritä uudelleen."));
    } finally {
      setStage('idle');
      if (input.current) input.current.value = '';
    }
  };

  const busy = stage !== 'idle';
  return (
    <div className="docs">
      {uploaded.length === 0 ? (
        <Empty icon={<Paperclip size={20} />} title="Ei liitteitä">{canUpload ? "Henkilöllisyystodistus, kotipaikkatodistus, tulotiedot: lataa ne tähän PDF-, JPEG- tai PNG-muodossa." : "Tähän hakemukseen ei ole ladattu liitteitä."}</Empty>
      ) : (
        <ul className="doc-list" data-testid="list-documents">
          {uploaded.map((d) => (
            <li key={d.id} data-testid={`document-${d.id}`}>
              <span className="doc-ico">{d.contentType === 'application/pdf' ? 'PDF' : d.contentType === 'image/png' ? 'PNG' : 'JPG'}</span>
              <div className="doc-meta"><strong>{d.name}</strong><span>{fmtSize(d.size)} · {fmtDateTime(d.createdAt)}</span></div>
              <a className="icon-btn sm" href={getDownloadDocumentUrl(d.id)} aria-label={`Lataa ${d.name}`} data-testid={`link-download-${d.id}`}><Download size={16} /></a>
              {canDelete && (confirm === d.id ? (
                <span className="confirm-inline">
                  <button type="button" className="btn-danger sm" disabled={del.isPending} onClick={() => del.mutate({ id: d.id }, { onSuccess: () => { setConfirm(null); refresh(); } })} data-testid={`button-confirm-delete-${d.id}`}>Poista</button>
                  <button type="button" className="btn-line sm" onClick={() => setConfirm(null)}>Peruuta</button>
                </span>
              ) : (
                <button type="button" className="icon-btn sm" aria-label={`Poista ${d.name}`} onClick={() => setConfirm(d.id)} data-testid={`button-delete-${d.id}`}><Trash2 size={16} /></button>
              ))}
            </li>
          ))}
        </ul>
      )}
      {del.isError && <p className="form-error" role="alert">{errMsg(del.error)}</p>}
      {canUpload && (
        <div className={`drop${busy ? ' is-busy' : ''}`}>
          <input ref={input} id={`file-${appId}`} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="sr"
            onChange={(e) => onFile(e.target.files?.[0])} disabled={busy} data-testid="input-file" />
          <label htmlFor={`file-${appId}`} className="drop-label">
            {busy ? <Loader2 size={22} className="spin" /> : <FileUp size={22} />}
            <span>{busy ? STAGE_LABEL[stage] : <>Valitse tiedosto<small>PDF, JPEG tai PNG · enintään 10 Mt.</small></>}</span>
          </label>
          <p className="fine"><Lock size={12} /> Yksityinen tallennustila: vain hakemuksen omistaja ja valtuutettu tiimi voivat ladata näitä liitteitä.</p>
        </div>
      )}
      {error && <p className="form-error" role="alert" data-testid="text-upload-error">{error}</p>}
    </div>
  );
}
