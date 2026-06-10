import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const QA = [
  {
    q: 'Is there a free plan?',
    a: 'Yes — the Starter plan is free for up to 3 team members with 1 project workspace. No credit card required.',
  },
  {
    q: 'How does the SMS alert system work?',
    a: 'On signup and on every successful payment, we send an SMS via Twilio to the phone number on file. Phone numbers are stored in Supabase and never shared with third parties.',
  },
  {
    q: 'Can I change my plan later?',
    a: 'Of course. You can upgrade, downgrade, or cancel any time from the Stripe-hosted customer portal linked from your dashboard.',
  },
  {
    q: 'Which currencies do you support?',
    a: 'USD, EUR, GBP, INR, JPY, AUD, and CAD. Stripe handles the conversion and tax calculations.',
  },
  {
    q: 'Is my data secure?',
    a: 'Yes. All data is stored in Supabase with Row Level Security, encrypted at rest and in transit. We never store payment details — Stripe handles that.',
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="container-app py-20">
      <div className="text-center max-w-2xl mx-auto">
        <span className="badge">FAQ</span>
        <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-ink-950 tracking-tight">Common questions</h2>
      </div>
      <div className="mt-10 max-w-2xl mx-auto divide-y divide-ink-100 card p-2">
        {QA.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full flex items-center justify-between text-left py-4 px-4 rounded-md hover:bg-ink-50"
              >
                <span className="font-medium text-ink-900">{item.q}</span>
                {isOpen ? <Minus size={16} className="text-ink-500" /> : <Plus size={16} className="text-ink-500" />}
              </button>
              {isOpen && <p className="px-4 pb-4 text-sm text-ink-600 leading-relaxed">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
