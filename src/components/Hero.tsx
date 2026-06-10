import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Zap, Shield } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-mesh-light" />
      <Helmet>
        <title>CloudSync — Build and ship with your global team</title>
      </Helmet>
      <div className="container-app pt-16 pb-20 md:pt-24 md:pb-32 text-center">
        <span className="badge mb-5"><Sparkles size={12} /> New · v2.0 with multi-currency billing</span>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-ink-950 max-w-3xl mx-auto leading-[1.05]">
          Build and ship with your <span className="gradient-text">global team</span>
        </h1>
        <p className="mt-5 text-lg text-ink-600 max-w-2xl mx-auto">
          CloudSync is the subscription platform for distributed teams. Real-time dashboards, instant SMS alerts, and Stripe-powered billing in 7 currencies.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/signup" className="btn-primary btn-lg">Get started — free <ArrowRight size={16} /></Link>
          <a href="#pricing" className="btn-secondary btn-lg">See pricing</a>
        </div>
        <p className="mt-4 text-xs text-ink-500">No credit card required · Free 14-day Pro trial · Cancel anytime</p>

        <div className="mt-14 mx-auto max-w-5xl">
          <div className="card p-2 shadow-xl shadow-brand-600/5 ring-1 ring-ink-200/60">
            <div className="rounded-xl overflow-hidden bg-gradient-to-br from-ink-900 to-ink-950 aspect-[16/9] relative">
              <HeroMockup />
            </div>
          </div>
        </div>

        <div className="mt-16">
          <p className="text-xs uppercase tracking-widest text-ink-500 font-semibold">Trusted by fast-moving teams</p>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-x-8 gap-y-4 items-center text-ink-400">
            {['Acme', 'Globex', 'Initech', 'Hooli', 'Pied Piper', 'Soylent'].map(n => (
              <div key={n} className="font-semibold tracking-tight text-base text-ink-400/80">{n}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroMockup() {
  return (
    <div className="absolute inset-0 p-6 text-white text-left">
      <div className="flex items-center gap-1.5 mb-5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
        <span className="ml-3 text-xs text-white/50 font-mono">app.cloudsync.io/dashboard</span>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { label: 'Active users', val: '12,847', delta: '+12%' },
          { label: 'MRR', val: '$48.2k', delta: '+8%' },
          { label: 'Churn', val: '1.4%', delta: '-0.3%' },
        ].map(s => (
          <div key={s.label} className="rounded-lg bg-white/5 border border-white/10 p-3">
            <div className="text-[10px] uppercase tracking-wider text-white/50">{s.label}</div>
            <div className="text-lg font-bold mt-0.5">{s.val}</div>
            <div className="text-[10px] text-emerald-400">{s.delta}</div>
          </div>
        ))}
      </div>
      <div className="rounded-lg bg-white/5 border border-white/10 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-white/60">Revenue — last 7 days</span>
          <span className="text-[10px] text-white/40">UTC</span>
        </div>
        <svg viewBox="0 0 400 90" className="w-full h-20">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b6bff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#3b6bff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0,70 L40,60 L80,65 L120,45 L160,50 L200,30 L240,38 L280,20 L320,28 L360,12 L400,18 L400,90 L0,90 Z" fill="url(#g)" />
          <path d="M0,70 L40,60 L80,65 L120,45 L160,50 L200,30 L240,38 L280,20 L320,28 L360,12 L400,18" stroke="#3b6bff" strokeWidth="2" fill="none" />
        </svg>
      </div>
    </div>
  );
}
