import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send } from 'lucide-react';
import { Link } from 'wouter';
import { useAddInquiryMessage, useGetInquiry } from '@workspace/api-client-react';
import { errMsg, fmtDateTime } from '@/lib/format';

const STATUS_LABEL = { new: 'Uusi', processing: 'Käsittelyssä', done: 'Käsitelty' };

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

  if (query.isLoading) return <div className="form-card">Ladataan keskustelua…</div>;
  if (query.isError || !detail) return (
    <div className="form-card">
      <p className="form-error" role="alert">{errMsg(query.error, 'Keskustelua ei löytynyt tai sinulla ei ole siihen pääsyä.')}</p>
      <button type="button" className="btn-line" onClick={() => query.refetch()}>Yritä uudelleen</button>
    </div>
  );

  const inquiry = detail.inquiry;
  const messages = detail.messages;
  return (
    <section className="gp-thread" aria-label="Viestikeskustelu">
      <header className="gp-thread-head">
        <div>
          <span className="eyebrow">{inquiry.reference} · {STATUS_LABEL[inquiry.status]}</span>
          <h2>{inquiry.kind === 'contact' ? 'Yhteydenotto' : 'Viestiketju'}</h2>
          <p>{inquiry.name} · {inquiry.email}{inquiry.phone ? ` · ${inquiry.phone}` : ''}</p>
        </div>
        <Link className="mini-link" href={staff ? '/equipe/messages' : '/espace-client'}><ArrowLeft size={15} /> Takaisin</Link>
      </header>
      <div className="gp-thread-list" aria-live="polite">
        {messages.map((message) => (
          <article key={message.id} className={`gp-thread-message${message.internal ? ' is-internal' : ''}`}>
            <header>
              <strong>{message.senderName}</strong>
              <time dateTime={message.createdAt}>{fmtDateTime(message.createdAt)}</time>
              {message.internal && <span className="badge">Sisäinen</span>}
            </header>
            <p>{message.text}</p>
          </article>
        ))}
        <div ref={endRef} />
      </div>
      {inquiry.status === 'done' && !staff ? (
        <p className="gp-thread-closed">Tämä keskustelu on merkitty käsitellyksi.</p>
      ) : (
        <form className="gp-thread-compose" onSubmit={send}>
          <label className="f" htmlFor="inquiry-reply">
            <span>{internal ? 'Sisäinen muistiinpano' : staff ? 'Vastauksesi' : 'Viestisi'}</span>
            <textarea id="inquiry-reply" rows={4} value={text} maxLength={4000}
              placeholder={internal ? 'Vain tiimin nähtäväksi.' : 'Kirjoita viestisi tähän.'}
              onChange={(event) => setText(event.target.value)} />
          </label>
          {staff && <label className="check gp-thread-internal">
            <input type="checkbox" checked={internal} onChange={(event) => setInternal(event.target.checked)} />
            <span>Vain tiimin nähtäväksi</span>
          </label>}
          {add.isError && <p className="form-error" role="alert">{errMsg(add.error, 'Viestin lähetys epäonnistui.')}</p>}
          <button type="submit" className="button button-red" disabled={!text.trim() || add.isPending}>
            {add.isPending ? 'Tallennetaan…' : staff && !internal ? 'Lähetä vastaus' : 'Lähetä viesti'} <Send size={16} />
          </button>
        </form>
      )}
    </section>
  );
}
