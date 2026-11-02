import { useParams } from 'wouter';
import { Protected } from '@/components/Guards';
import { InquiryConversation } from '@/components/InquiryConversation';
import { useMeta } from '@/lib/meta';

export default function ClientInquiry() {
  useMeta('Viestini — Globalpartnersky');
  const { id = '' } = useParams<{ id: string }>();
  return (
    <Protected gateTitle="Kirjaudu viestiketjuun" gateText="Kirjaudu sisään nähdäksesi oman yhteydenottosi ja tiimin vastaukset.">
      {() => <section className="section"><div className="container narrow"><InquiryConversation id={id} /></div></section>}
    </Protected>
  );
}
