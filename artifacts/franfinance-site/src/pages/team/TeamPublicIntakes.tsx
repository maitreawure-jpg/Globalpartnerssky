import { useState } from 'react';
import { Download, Files, RefreshCw } from 'lucide-react';
import {
  downloadPublicIntakeFile,
  getListPublicIntakesQueryKey,
  useListPublicIntakes,
  type Profile,
} from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { Empty, ErrorState, Skel } from '@/components/States';
import { TeamShell } from '@/pages/team/TeamShell';
import { errMsg, fmtDateTime } from '@/lib/format';
import { useMeta } from '@/lib/meta';

export default function TeamPublicIntakes() {
  useMeta('Team · Moduli pubblici — Globalpartnersky');
  return <Protected level="admin">{(me) => <IntakeQueue me={me} />}</Protected>;
}

function IntakeQueue({ me }: { me: Profile }) {
  const list = useListPublicIntakes({
    query: { queryKey: getListPublicIntakesQueryKey(), refetchInterval: 30_000 },
  });
  const [downloading, setDownloading] = useState('');
  const [downloadError, setDownloadError] = useState('');

  async function download(intakeId: string, fileId: string, name: string) {
    setDownloading(fileId);
    setDownloadError('');
    try {
      const blob = await downloadPublicIntakeFile(intakeId, fileId);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = name;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setDownloadError(errMsg(error, 'Download del file non riuscito.'));
    } finally {
      setDownloading('');
    }
  }

  return (
    <TeamShell
      me={me}
      title="Moduli pubblici"
      sub="Nomi e allegati privati inviati tramite il modulo pubblico della home page."
      actions={<button type="button" className="btn-line" onClick={() => list.refetch()}><RefreshCw size={15} className={list.isFetching ? 'spin' : ''} /> Aggiorna</button>}
    >
      {downloadError && <p className="form-error" role="alert">{downloadError}</p>}
      {list.isLoading ? <Skel lines={5} tall /> : list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} />
        : !list.data?.length ? <Empty icon={<Files size={22} />} title="Nessun invio">Qui verranno visualizzati i nuovi invii dal modulo pubblico.</Empty>
        : (
          <div className="public-intake-admin-list">
            {list.data.map((intake) => (
              <article className="public-intake-admin-card" key={intake.id} data-testid={`public-intake-${intake.id}`}>
                <div className="public-intake-admin-head">
                  <div><span className="eyebrow red">Modulo pubblico</span><h2>{intake.firstName} {intake.lastName}</h2></div>
                  <time>{fmtDateTime(intake.createdAt)}</time>
                </div>
                <p>{intake.files.length} allegati</p>
                <ul>
                  {intake.files.map((file) => (
                    <li key={file.id}>
                      <span>{file.name}<small>{(file.size / (1024 * 1024)).toFixed(1)} Mt</small></span>
                      <button type="button" className="mini-link strong" disabled={downloading === file.id} onClick={() => download(intake.id, file.id, file.name)}>
                        <Download size={15} />{downloading === file.id ? 'Download in corso…' : 'Scarica'}
                      </button>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
    </TeamShell>
  );
}
