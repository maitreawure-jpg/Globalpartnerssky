import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { AlertTriangle, Info, ArrowRight } from 'lucide-react';
import { useMeta } from '@/lib/meta';

const eur = new Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR' });

export function computeLoan(amount: number, months: number, annualRate: number) {
  const r = annualRate / 100 / 12;
  const monthly = r === 0 ? amount / months : (amount * r) / (1 - Math.pow(1 + r, -months));
  const total = monthly * months;
  return { monthly, total, interest: total - amount };
}

export default function Simulation() {
  useMeta("Opettavainen kuukausierälaskuri — KL-FINANCE", "Arvioi kuukausierä, kokonaiskustannus ja korot pelkästään opetustarkoituksessa.");
  const [amount, setAmount] = useState('8000');
  const [months, setMonths] = useState('48');
  const [rate, setRate] = useState('5.9');

  const a = Number(amount.replace(',', '.'));
  const m = Number(months);
  const t = Number(rate.replace(',', '.'));
  const errors = {
    amount: !(a >= 100 && a <= 200000) ? "Syötä summa 100 € ja 200 000 € väliltä." : '',
    months: !(Number.isInteger(m) && m >= 3 && m <= 120) ? "Syötä kesto 3 ja 120 kuukauden väliltä." : '',
    rate: !(t >= 0 && t <= 30) || rate.trim() === '' ? "Syötä korko 0 % ja 30 % väliltä." : '',
  };
  const valid = !errors.amount && !errors.months && !errors.rate;
  const res = useMemo(() => (valid ? computeLoan(a, m, t) : null), [valid, a, m, t]);

  return (
    <section className="section sim-section">
      <div className="container sim-grid">
        <div>
          <span className="eyebrow red">Opettavainen laskuri</span>
          <h1 className="sim-title">Paljonko luotto todella maksaa?</h1>
          <p className="lead">Muuta summaa, kestoa ja korkoa nähdäksesi vaikutuksen kuukausierään ja kokonaiskustannuksiin. Laskenta tapahtuu selaimessasi.</p>
          <form className="sim-form" onSubmit={(e) => e.preventDefault()} noValidate>
            {([
              ['amount', "Lainattu summa (€)", amount, setAmount, '100'],
              ['months', "Kesto (kuukautta)", months, setMonths, '1'],
              ['rate', "Havainnollistava vuotuinen korko (%)", rate, setRate, '0.1'],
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
              <span className="res-label">Arvioitu kuukausierä</span>
              <strong className="res-big" data-testid="text-monthly">{eur.format(res.monthly)}</strong>
              <dl>
                <div><dt>Takaisinmaksettava summa yhteensä</dt><dd data-testid="text-total">{eur.format(res.total)}</dd></div>
                <div><dt>Sisältäen korot</dt><dd data-testid="text-interest">{eur.format(res.interest)}</dd></div>
              </dl>
              <div className="bar" aria-hidden="true"><span style={{ transform: `scaleX(${a / res.total})` }} /></div>
              <p className="bar-legend"><i /> Pääoma<i className="r" /> Korot</p>
            </>
          ) : <p className="res-empty"><Info size={20} aria-hidden="true" /> Korjaa kenttiä nähdäksesi arvion.</p>}
          <div className="sim-note">
            <AlertTriangle size={18} aria-hidden="true" />
            <p>Ei-sopimuksellinen opetuksellinen arvio, ei sisällä kuluja tai vakuutuksia. Tämä ei ole luottotarjous; laskelmaa ei tallenneta tai lähetetä. <b>Luoton ottaminen sitouttaa ja se on maksettava takaisin. Tarkista takaisinmaksukykysi ennen sitoutumista.</b></p>
          </div>
          <Link href="/demande-credit" className="button button-red sim-cta" data-testid="link-apply-sim">Valmistele hakemukseni<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
