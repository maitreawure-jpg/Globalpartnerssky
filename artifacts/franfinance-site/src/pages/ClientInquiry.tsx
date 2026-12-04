import { useParams } from 'wouter';
import { Protected } from '@/components/Guards';
import { InquiryConversation } from '@/components/InquiryConversation';
import { useMeta } from '@/lib/meta';

export default function ClientInquiry() {
  useMeta('I miei messaggi — Globalpartnersky');
  const { id = '' } = useParams<{ id: string }>();
  return (
    <Protected gateTitle="Accedi alla conversazione" gateText="Accedi per consultare i tuoi messaggi e le risposte del team.">
      {() => <section className="section"><div className="container narrow"><InquiryConversation id={id} /></div></section>}
    </Protected>
  );
}
