import { useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, ArrowRight, Check, FileText, Loader2, ShieldCheck, Upload, X } from 'lucide-react';
import {
  completePublicIntakeUpload,
  createPublicIntake,
  requestPublicIntakeUpload,
  type PublicIntakeUploadInput,
} from '@workspace/api-client-react';
import { useMeta } from '@/lib/meta';

const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

function formatSize(size: number): string {
  return size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Invio non riuscito. Riprova.';
}

function validName(value: string): boolean {
  return /^[\p{L}\p{N}][\p{L}\p{N} .’'-]{0,79}$/u.test(value.trim());
}

export default function PublicIntake() {
  useMeta('Invia i tuoi documenti — Globalpartnersky', 'Invia il tuo nome e i documenti a Globalpartnersky.');
  const [, navigate] = useLocation();
  const submissionKey = useRef(crypto.randomUUID());
  const completedByFile = useRef(new Map<string, string>());
  const requestedUploads = useRef(new Map<string, { id: string; uploadUrl: string }>());
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const chooseFiles = (selected: FileList | null) => {
    if (!selected) return;
    const next = Array.from(selected);
    if (next.length > MAX_FILES) {
      setError('Puoi allegare al massimo cinque file.');
      return;
    }
    const bad = next.find((file) => !ALLOWED_TYPES.includes(file.type) || file.size <= 0 || file.size > MAX_SIZE);
    if (bad) {
      setError('Seleziona un file PDF, JPG o PNG di dimensioni non superiori a 10 MB.');
      return;
    }
    setError('');
    setFiles(next);
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!validName(firstName) || !validName(lastName)) {
      setError('Controlla nome e cognome. Usa lettere o numeri.');
      return;
    }
    if (files.length < 1) {
      setError('Allega almeno un file.');
      return;
    }
    setPending(true);
    try {
      for (const file of files) {
        const key = `${file.name}:${file.size}:${file.lastModified}`;
        if (completedByFile.current.has(key)) continue;
        let requested = requestedUploads.current.get(key);
        if (!requested) {
          const input: PublicIntakeUploadInput = {
            submissionKey: submissionKey.current,
            name: file.name,
            contentType: file.type as PublicIntakeUploadInput['contentType'],
            size: file.size,
          };
          const result = await requestPublicIntakeUpload(input);
          requested = { id: result.file.id, uploadUrl: result.uploadUrl };
          requestedUploads.current.set(key, requested);
        }
        const upload = await fetch(requested.uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type },
          body: file,
        });
        if (!upload.ok) throw new Error('Caricamento del file non riuscito. Controlla la connessione e riprova.');
        await completePublicIntakeUpload(requested.id);
        completedByFile.current.set(key, requested.id);
      }
      await createPublicIntake({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        submissionKey: submissionKey.current,
      });
      navigate('/thank-you?type=files');
    } catch (submitError) {
      setError(errorText(submitError));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="public-intake-page">
      <div className="container public-intake-wrap">
        <Link href="/" className="public-intake-back"><ArrowLeft size={16} /> Torna alla home</Link>
        <section className="public-intake-card">
          
          <form onSubmit={submit} noValidate className="public-intake-form">
            <div className="public-intake-fields">
              <label className="f" htmlFor="public-first-name">
                Nome
                <input id="public-first-name" name="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" maxLength={80} required />
              </label>
              <label className="f" htmlFor="public-last-name">
                Cognome
                <input id="public-last-name" name="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" maxLength={80} required />
              </label>
            </div>
            <div className="public-intake-file-block">
              <label className="public-intake-file-label" htmlFor="public-files">Allega i documenti (PDF, JPG o PNG)</label>
              
              <label className="public-intake-file-picker" htmlFor="public-files">
                <Upload size={20} />
                <span>Seleziona i file</span>
                <input id="public-files" type="file" accept={ACCEPT} multiple onChange={(e) => chooseFiles(e.currentTarget.files)} />
              </label>
              {files.length > 0 && (
                <ul className="public-intake-file-list">
                  {files.map((file, index) => (
                    <li key={`${file.name}-${file.lastModified}-${index}`}>
                      <FileText size={17} />
                      <span>{file.name}<small>{formatSize(file.size)}</small></span>
                      <button type="button" aria-label={`Rimuovi ${file.name}`} onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}><X size={16} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="public-intake-privacy">Non allegare credenziali bancarie, password o codici identificativi personali.</p>
            {error && <p className="form-error" role="alert" aria-live="polite">{error}</p>}
            <button className="button button-red public-intake-submit" type="submit" disabled={pending}>
              {pending ? <><Loader2 size={17} className="spin" /> Invio in corso...</> : <>Invia i documenti<ArrowRight size={17} /></>}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
