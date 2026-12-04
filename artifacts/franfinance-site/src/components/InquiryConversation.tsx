import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send } from 'lucide-react';
import { Link } from 'wouter';
import { useAddInquiryMessage, useGetInquiry } from '@workspace/api-client-react';
import { errMsg, fmtDateTime } from '@/lib/format';

const STATUS_LABEL = { new: 'Nuovo', processing: 'In corso', done: 'Completato' };

export function InquiryConversation({ id, staff = false }: { id: string; staff?: boolean }) {
  const query = useGetInquiry(id, { query: { refetchInterval: 30_000 } });
  const add = useAddInquiryMessage();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [internal, setInternal] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const detail = query.data;

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [detail?.messages.length]);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = text.trim();
    if (!content || add.isPending) return;
    add.mutate({ id, data: { text: content, internal, clientMessageId: crypto.randomUUID() } }, {
      onSuccess: async () => {
        setText('');
        setInternal(false);
        await queryClient.invalidateQueries();
      },
    });
  };

  if (query.isLoading) return <div className="form-card">Caricamento della conversazione…</div>;
  if (query.isError || !detail) return (
    <div className="form-card">
      <p className="form-error" role="alert">{errMsg(query.error, 'Conversazione non trovata o accesso non consentito.')}</p>
      <button type="button" className="btn-line" onClick={() => query.refetch()}>Riprova</button>
    </div>
  );

  const inquiry = detail.inquiry;
  const messages = detail.messages;
  return (
    <section className="gp-thread" aria-label="Conversazione">
      <header className="gp-thread-head">
        <div>
          <span className="eyebrow">{inquiry.reference} · {STATUS_LABEL[inquiry.status]}</span>
          <h2>{inquiry.kind === 'contact' ? 'Messaggio' : 'Conversazione'}</h2>
          <p>{inquiry.name} · {inquiry.email}{inquiry.phone ? ` · ${inquiry.phone}` : ''}</p>
        </div>
        <Link className="mini-link" href={staff ? '/equipe/messages' : '/espace-client'}><ArrowLeft size={15} /> Indietro</Link>
      </header>
      <div className="gp-thread-list" aria-live="polite">
        {messages.map((message) => (
          <article key={message.id} className={`gp-thread-message${message.internal ? ' is-internal' : ''}`}>
            <header>
              <strong>{message.senderName}</strong>
              <time dateTime={message.createdAt}>{fmtDateTime(message.createdAt)}</time>
              {message.internal && <span className="badge">Interno</span>}
            </header>
            <p>{message.text}</p>
          </article>
        ))}
        <div ref={endRef} />
      </div>
      {inquiry.status === 'done' && !staff ? (
        <p className="gp-thread-closed">Questa conversazione è stata contrassegnata come completata.</p>
      ) : (
        <form className="gp-thread-compose" onSubmit={send}>
          <label className="f" htmlFor="inquiry-reply">
            <span>{internal ? 'Nota interna' : staff ? 'La tua risposta' : 'Il tuo messaggio'}</span>
            <textarea id="inquiry-reply" rows={4} value={text} maxLength={4000}
              placeholder={internal ? 'Visibile solo al team.' : 'Scrivi qui il tuo messaggio.'}
              onChange={(event) => setText(event.target.value)} />
          </label>
          {staff && <label className="check gp-thread-internal">
            <input type="checkbox" checked={internal} onChange={(event) => setInternal(event.target.checked)} />
            <span>Visibile solo al team</span>
          </label>}
          {add.isError && <p className="form-error" role="alert">{errMsg(add.error, 'Invio del messaggio non riuscito.')}</p>}
          <button type="submit" className="button button-red" disabled={!text.trim() || add.isPending}>
            {add.isPending ? 'Salvataggio…' : staff && !internal ? 'Invia la risposta' : 'Invia il messaggio'} <Send size={16} />
          </button>
        </form>
      )}
    </section>
  );
}
