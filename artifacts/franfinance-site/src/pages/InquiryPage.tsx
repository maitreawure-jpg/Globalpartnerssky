import { useLocation } from 'wouter';
import { Link } from 'wouter';
import { MessageSquareText, PhoneCall, Scale, MailX, ShieldCheck, Clock3, FileText } from 'lucide-react';
import type { InquiryInputKind } from '@workspace/api-client-react';
import { useGetContentPage } from '@workspace/api-client-react';
import { Protected } from '@/components/Guards';
import { InquiryForm } from '@/components/InquiryForm';
import { useMeta } from '@/lib/meta';

const CONF: Record<'contact' | 'callback' | 'complaint' | 'unsubscribe', { eyebrow: string; title: string; intro: string; Icon: typeof PhoneCall; points: string[] }> = {
  contact: {
    eyebrow: "Ota yhteyttä", title: "Kysyttävää? Kirjoita meille.", Icon: MessageSquareText,
    intro: "Lähetä yleinen kysymys tai kerro, millaista rahoitusta koskevaa tietoa etsit. Älä sisällytä pankkitunnuksia tai muita salaisia tietoja.",
    points: ["Viesti tallennetaan asiakastilillesi", "Valtuutettu tiimi vastaa samassa keskustelussa", "Älä lähetä tunnuksia tai pankkiyhteystietoja"],
  },
  callback: {
    eyebrow: "Pyydä takaisinsoittoa", title: "Pyydä takaisinsoittoa.", Icon: PhoneCall,
    intro: "Jätä numerosi ja ajat, jolloin olet tavoitettavissa. Tiimin jäsen voi ottaa sinuun yhteyttä pyyntösi käsittelyn yhteydessä.",
    points: ["Takaisinsoitto ei ole välitön eikä automaattinen", "Ilmoita ajat, jolloin olet tavoitettavissa", "Puhelu ei ole luottopäätös"],
  },
  complaint: {
    eyebrow: "Reklamaatiot", title: "Ilmoita erimielisyydestä tai ongelmasta.", Icon: Scale,
    intro: "Kuvaile tilanne asiallisesti ja liitä mukaan hakemuksesi viitenumero, jos sinulla on sellainen. Tiimi rekisteröi ja seuraa reklamaatiotasi erillisessä jonossa.",
    points: ["Viitenumero annetaan heti rekisteröinnin yhteydessä", "Mainitse päivämäärät ja hakemuksen viitenumero", "Sisäinen seuranta käsittelyn päättymiseen asti"],
  },
  unsubscribe: {
    eyebrow: "Peruuta tilaus", title: "Lopeta viestien vastaanottaminen.", Icon: MailX,
    intro: "Ilmoita kyseinen sähköpostiosoite. Peruutuspyyntösi kirjataan ja käsitellään tiimin toimesta; tämä ei poista vireillä olevaa luottohakemusta, jota voit hallinnoida asiakaspalvelusi kautta.",
    points: ["Pyyntö rekisteröity viitenumerolla", "Tiimin manuaalinen käsittely", "Hakemuksesi pysyvät nähtävissä"],
  },
};

export default function InquiryPage({ kind }: { kind: keyof typeof CONF }) {
  const [loc] = useLocation();
  const c = CONF[kind];
  useMeta(`${c.eyebrow} — Globalpartnersky`, c.intro);
  const path = loc.endsWith('/') ? loc : `${loc}/`;
  const page = useGetContentPage({ path }, { query: { enabled: path !== '/contact/', retry: false, queryKey: ['/api/content/page', { path }] } });
  const { Icon } = c;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><Icon size={15} aria-hidden="true" /> {c.eyebrow}</span>
          <h1>{c.title}</h1>
          <p>{c.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container two-col">
          <div>
            <Protected gateTitle="Kirjaudu ennen viestin lähettämistä" gateText="Kirjaudu sisään tai luo tili. Viestisi tallennetaan asiakastilillesi, josta voit jatkaa keskustelua tiimin kanssa.">
              {(me) => <InquiryForm kind={kind as InquiryInputKind} profile={me} />}
            </Protected>
          </div>
          <aside className="side-stack">
            <div className="side-card">
              <h3>Mitä seuraavaksi tapahtuu</h3>
              <ul className="ticks">{c.points.map((p, i) => <li key={p}>{[<ShieldCheck key="a" size={17} />, <Clock3 key="b" size={17} />, <FileText key="c" size={17} />][i]}{p}</li>)}</ul>
            </div>
            <div className="side-card navy-card">
              <h3>Onko sinulla rahoitustarpeita?</h3>
              <p>Kirjaudu sisään, jotta hakemus ja myöhempi viestintä tallentuvat turvallisesti tilillesi.</p>
              <Link href="/demande-credit" className="button button-red sm">Hae nyt</Link>
            </div>
            {page.data && page.data.sections.length > 0 && (
              <div className="side-card">
                {page.data.sections.slice(0, 3).map((s) => (
                  <div key={s.heading} className="side-sec"><h4>{s.heading}</h4><p>{s.text}</p></div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
