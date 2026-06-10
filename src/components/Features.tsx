import { Bell, Globe2, CreditCard, ShieldCheck, Zap, BarChart3 } from 'lucide-react';

const FEATURES = [
  {
    icon: Bell,
    title: 'Real-time SMS alerts',
    body: 'Twilio-powered notifications reach your team in seconds, anywhere in the world. 200+ countries supported.',
  },
  {
    icon: Globe2,
    title: 'Multi-currency billing',
    body: 'Charge in 7 major currencies. Stripe handles conversion, taxes, and invoicing — you handle growth.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    body: 'Supabase Row Level Security, encrypted at rest and in transit. SOC 2 controls on the Business tier.',
  },
  {
    icon: Zap,
    title: 'Built for speed',
    body: 'Sub-100ms dashboards, edge-cached APIs, and 99.9% uptime SLA. Your team will not wait.',
  },
  {
    icon: CreditCard,
    title: 'Self-serve billing',
    body: 'Customers update cards, switch plans, and download invoices from a Stripe-hosted portal.',
  },
  {
    icon: BarChart3,
    title: 'Actionable analytics',
    body: 'MRR, churn, LTV, and cohort retention in one view. Export to CSV with one click.',
  },
];

export default function Features() {
  return (
    <section id="features" className="container-app py-20">
      <div className="text-center max-w-2xl mx-auto">
        <span className="badge">Why CloudSync</span>
        <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-ink-950 tracking-tight">
          Everything your team needs in one place
        </h2>
        <p className="mt-3 text-ink-600">Six tools that replace a dozen subscriptions. Cancel everything else.</p>
      </div>

      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card p-6 hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
              <Icon size={20} />
            </div>
            <h3 className="font-semibold text-ink-900">{title}</h3>
            <p className="text-sm text-ink-600 mt-1.5 leading-relaxed">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
