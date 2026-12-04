import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { AlertTriangle, Info, ArrowRight } from 'lucide-react';
import { useMeta } from '@/lib/meta';

const eur = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });

export function computeLoan(amount: number, months: number, annualRate: number) {
  const r = annualRate / 100 / 12;
  const monthly = r === 0 ? amount / months : (amount * r) / (1 - Math.pow(1 + r, -months));
  const total = monthly * months;
  return { monthly, total, interest: total - amount };
}

export default function Simulation() {
  useMeta("Calcolatore indicativo delle rate — Globalpartnersky", "Stima la rata mensile, il costo totale e gli interessi a scopo puramente informativo.");
  const [amount, setAmount] = useState('8000');
  const [months, setMonths] = useState('48');
  const [rate, setRate] = useState('5.9');

  const a = Number(amount.replace(',', '.'));
  const m = Number(months);
  const t = Number(rate.replace(',', '.'));
  const errors = {
    amount: !(a >= 100 && a <= 200000) ? "Inserisci un importo compreso tra 100 € e 200.000 €." : '',
    months: !(Number.isInteger(m) && m >= 3 && m <= 120) ? "Inserisci una durata compresa tra 3 e 120 mesi." : '',
    rate: !(t >= 0 && t <= 30) || rate.trim() === '' ? "Inserisci un tasso compreso tra 0% e 30%." : '',
  };
  const valid = !errors.amount && !errors.months && !errors.rate;
  const res = useMemo(() => (valid ? computeLoan(a, m, t) : null), [valid, a, m, t]);

  return (
    <section className="section sim-section">
      <div className="container sim-grid">
        <div>
          <span className="eyebrow red">Calcolatore indicativo</span>
          <h1 className="sim-title">Quanto costa davvero il credito?</h1>
          <p className="lead">Modifica l'importo, la durata e il tasso per vedere l'effetto sulla rata mensile e sul costo totale. Il calcolo avviene nel tuo browser.</p>
          <form className="sim-form" onSubmit={(e) => e.preventDefault()} noValidate>
            {([
              ['amount', "Importo richiesto (€)", amount, setAmount, '100'],
              ['months', "Durata (mesi)", months, setMonths, '1'],
              ['rate', "Tasso annuo indicativo (%)", rate, setRate, '0.1'],
            ] as const).map(([k, label, v, set, step]) => (
              <label key={k} className="field">
                <span>{label}</span>
                <input type="number" inputMode="decimal" step={step} value={v} onChange={(e) => set(e.target.value)}
                  aria-invalid={!!errors[k]} aria-describedby={`${k}-err`} data-testid={`input-${k}`} />
                {errors[k] && <small id={`${k}-err`} className="err">{errors[k]}</small>}
              </label>
            ))}
          </form>
        </div>
        <div className="sim-result" aria-live="polite" data-testid="sim-result">
          {res ? (
            <>
              <span className="res-label">Rata mensile stimata</span>
              <strong className="res-big" data-testid="text-monthly">{eur.format(res.monthly)}</strong>
              <dl>
                <div><dt>Importo totale da rimborsare</dt><dd data-testid="text-total">{eur.format(res.total)}</dd></div>
                <div><dt>Di cui interessi</dt><dd data-testid="text-interest">{eur.format(res.interest)}</dd></div>
              </dl>
              <div className="bar" aria-hidden="true"><span style={{ transform: `scaleX(${a / res.total})` }} /></div>
              <p className="bar-legend"><i /> Capitale<i className="r" /> Interessi</p>
            </>
          ) : <p className="res-empty"><Info size={20} aria-hidden="true" /> Correggi i campi per visualizzare la stima.</p>}
          <div className="sim-note">
            <AlertTriangle size={18} aria-hidden="true" />
            <p>Stima puramente informativa, non contrattuale, che non include commissioni o assicurazioni. Non è un'offerta di credito; il calcolo non viene salvato né inviato. <b>Il credito comporta un impegno e deve essere rimborsato. Valuta la tua capacità di rimborso prima di impegnarti.</b></p>
          </div>
          <Link href="/demande-credit" className="button button-red sim-cta" data-testid="link-apply-sim">Fai una richiesta<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
