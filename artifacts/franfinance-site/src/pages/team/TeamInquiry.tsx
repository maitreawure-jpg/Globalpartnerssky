import { useParams } from 'wouter';
import { Protected } from '@/components/Guards';
import { InquiryConversation } from '@/components/InquiryConversation';
import { TeamShell } from '@/pages/team/TeamShell';
import { useMeta } from '@/lib/meta';
import type { Profile } from '@workspace/api-client-react';

export default function TeamInquiry() {
  useMeta('Tiimi · Keskustelu — Globalpartnersky');
  const { id = '' } = useParams<{ id: string }>();
  return <Protected level="staff">{(me) => <TeamConversation id={id} me={me} />}</Protected>;
}

function TeamConversation({ id, me }: { id: string; me: Profile }) {
  return (
    <TeamShell me={me} title="Yhteydenotto" sub="Vastaa asiakkaalle tästä keskustelusta tai lisää tiimin sisäinen muistiinpano.">
      <InquiryConversation id={id} staff />
    </TeamShell>
  );
}
