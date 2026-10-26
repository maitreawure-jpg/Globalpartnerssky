import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { AlertTriangle, Info, ArrowRight } from 'lucide-react';
import { useMeta } from '@/lib/meta';

const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

export function computeLoan(amount: number, months: number, annualRate: number) {
  const r = annualRate / 100 / 12;
  const monthly = r === 0 ? amount / months : (amount * r) / (1 - Math.pow(1 + r, -months));
  const total = monthly * months;
  return { monthly, total, interest: total - amount };
}

export default function Simulation() {
  useMeta('Calculateur pédagogique de mensualité — Globalpartnersky', 'Estimez une mensualité, un coût total et des intérêts à titre purement pédagogique.');
  const [amount, setAmount] = useState('8000');
  const [months, setMonths] = useState('48');
  const [rate, setRate] = useState('5.9');

  const a = Number(amount.replace(',', '.'));
  const m = Number(months);
  const t = Number(rate.replace(',', '.'));
  const errors = {
    amount: !(a >= 100 && a <= 200000) ? 'Indiquez un montant entre 100 € et 200 000 €.' : '',
    months: !(Number.isInteger(m) && m >= 3 && m <= 120) ? 'Indiquez une durée entière entre 3 et 120 mois.' : '',
    rate: !(t >= 0 && t <= 30) || rate.trim() === '' ? 'Indiquez un taux entre 0 % et 30 %.' : '',
  };
  const valid = !errors.amount && !errors.months && !errors.rate;
  const res = useMemo(() => (valid ? computeLoan(a, m, t) : null), [valid, a, m, t]);

  return (
    <section className="section sim-section">
      <div className="container sim-grid">
        <div>
          <span className="eyebrow red">Calculateur pédagogique</span>
          <h1 className="sim-title">Combien coûte vraiment un crédit ?</h1>
          <p className="lead">Faites varier montant, durée et taux pour voir l’effet sur la mensualité et sur le coût total. Le calcul s’effectue dans votre navigateur.</p>
          <form className="sim-form" onSubmit={(e) => e.preventDefault()} noValidate>
            {([
              ['amount', 'Montant emprunté (€)', amount, setAmount, '100'],
              ['months', 'Durée (mois)', months, setMonths, '1'],
              ['rate', 'Taux annuel illustratif (%)', rate, setRate, '0.1'],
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
              <span className="res-label">Mensualité estimée</span>
              <strong className="res-big" data-testid="text-monthly">{eur.format(res.monthly)}</strong>
              <dl>
                <div><dt>Montant total remboursé</dt><dd data-testid="text-total">{eur.format(res.total)}</dd></div>
                <div><dt>Dont intérêts</dt><dd data-testid="text-interest">{eur.format(res.interest)}</dd></div>
              </dl>
              <div className="bar" aria-hidden="true"><span style={{ transform: `scaleX(${a / res.total})` }} /></div>
              <p className="bar-legend"><i /> Capital <i className="r" /> Intérêts</p>
            </>
          ) : <p className="res-empty"><Info size={20} aria-hidden="true" /> Corrigez les champs pour afficher l’estimation.</p>}
          <div className="sim-note">
            <AlertTriangle size={18} aria-hidden="true" />
            <p>Estimation pédagogique non contractuelle, hors frais de dossier et assurance. Ce n’est pas une offre de crédit ; ce calcul n’est ni transmis ni conservé. <b>Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.</b></p>
          </div>
          <Link href="/demande-credit" className="button button-red sim-cta" data-testid="link-apply-sim">Préparer ma demande <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
