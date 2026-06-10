import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import { PLANS, CURRENCIES, Currency, formatPrice } from '../lib/plans';
import { useSettings } from '../lib/settings';

type Props = { showCurrency?: boolean; compact?: boolean };

export default function Pricing({ showCurrency = true, compact = false }: Props) {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');
  const { settings, setSettings } = useSettings();
  const currency = settings.currency;

  return (
    <section id="pricing" className="container-app py-20">
      <div className="text-center max-w-2xl mx-auto">
        <span className="badge"><Sparkles size={12} /> Simple pricing</span>
        <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-ink-950 tracking-tight">
          Pricing that scales with you
        </h2>
        <p className="mt-3 text-ink-600">Start free. Upgrade when you need SMS alerts and Stripe-powered billing.</p>

        <div className="mt-7 inline-flex items-center bg-ink-100 rounded-full p-1">
          {(['monthly', 'annual'] as const).map(c => (
            <button
              key={c}
              onClick={() => setCycle(c)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-full transition ${
                cycle === c ? 'bg-white shadow text-ink-900' : 'text-ink-600'
              }`}
            >
              {c === 'monthly' ? 'Monthly' : 'Annual'}
              {c === 'annual' && <span className="ml-1.5 text-emerald-600 text-xs">save 17%</span>}
            </button>
          ))}
        </div>

        {showCurrency && (
          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-ink-600">
            <span>Currency:</span>
            <select
              value={currency}
              onChange={e => setSettings({ ...settings, currency: e.target.value as Currency })}
              className="input !py-1.5 !w-auto text-sm"
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.symbol} {c.code} — {c.label}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="mt-12 grid md:grid-cols-3 gap-5">
        {PLANS.map(plan => {
          const priceUsd = cycle === 'monthly' ? plan.monthlyUsd : plan.annualUsd;
          const isFree = plan.id === 'free';
          return (
            <div
              key={plan.id}
              className={`card p-7 flex flex-col ${plan.highlight ? 'ring-2 ring-brand-500 shadow-xl shadow-brand-600/10 relative' : ''}`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-7 badge bg-brand-600 text-white">Most popular</span>
              )}
              <h3 className="text-lg font-bold text-ink-900">{plan.name}</h3>
              <p className="text-sm text-ink-600 mt-1">{plan.description}</p>
              <div className="mt-5 flex items-baseline gap-1">
                {isFree ? (
                  <span className="text-4xl font-extrabold text-ink-950">Free</span>
                ) : (
                  <>
                    <span className="text-4xl font-extrabold text-ink-950">
                      {formatPrice(priceUsd, currency, cycle === 'monthly')}
                    </span>
                    <span className="text-ink-500 text-sm">/{cycle === 'monthly' ? 'mo' : 'mo, billed annually'}</span>
                  </>
                )}
              </div>
              {plan.highlight && (
                <p className="text-xs text-ink-500 mt-1">14-day free trial · cancel anytime</p>
              )}
              <ul className="mt-6 space-y-2.5 text-sm text-ink-700 flex-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2">
                    <Check size={16} className="text-brand-600 mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                {isFree ? (
                  <Link to="/signup" className="btn-secondary w-full">Get started</Link>
                ) : plan.id === 'business' ? (
                  <a href="mailto:sales@cloudsync.io" className="btn-secondary w-full">Contact sales</a>
                ) : (
                  <Link to={`/signup?plan=${plan.id}&cycle=${cycle}`} className="btn-primary w-full">{plan.cta}</Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-10 text-center text-xs text-ink-500">
          All plans include unlimited integrations, GDPR-compliant data, and 99.9% uptime SLA on Business tier.
        </div>
      )}
    </section>
  );
}
