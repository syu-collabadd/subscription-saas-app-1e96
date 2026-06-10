export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY' | 'AUD' | 'CAD';

export const CURRENCIES: { code: Currency; symbol: string; rate: number; label: string }[] = [
  { code: 'USD', symbol: '$', rate: 1, label: 'US Dollar' },
  { code: 'EUR', symbol: '€', rate: 0.93, label: 'Euro' },
  { code: 'GBP', symbol: '£', rate: 0.79, label: 'British Pound' },
  { code: 'INR', symbol: '₹', rate: 83.5, label: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', rate: 156, label: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', rate: 1.52, label: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', rate: 1.37, label: 'Canadian Dollar' },
];

export type Plan = {
  id: 'free' | 'pro' | 'business';
  name: string;
  description: string;
  monthlyUsd: number;
  annualUsd: number;
  features: string[];
  highlight?: boolean;
  cta: string;
  priceId?: { monthly?: string; annual?: string };
};

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Starter',
    description: 'Everything to get a small team off the ground.',
    monthlyUsd: 0,
    annualUsd: 0,
    features: [
      'Up to 3 team members',
      '1 project workspace',
      'Daily email digest',
      'Community support',
    ],
    cta: 'Get started',
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For growing teams that need automation and SMS alerts.',
    monthlyUsd: 19,
    annualUsd: 190,
    highlight: true,
    features: [
      'Unlimited team members',
      '10 project workspaces',
      'Real-time SMS alerts (Twilio)',
      'Priority support',
      'Stripe-powered billing',
      'Custom integrations',
    ],
    cta: 'Start free trial',
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Advanced controls and global rollout for larger orgs.',
    monthlyUsd: 49,
    annualUsd: 490,
    features: [
      'Everything in Pro',
      'Unlimited workspaces',
      'SSO & SCIM provisioning',
      'Audit log + admin console',
      'Multi-currency billing',
      '99.9% uptime SLA',
    ],
    cta: 'Contact sales',
  },
];

export function formatPrice(usd: number, currency: Currency, monthly: boolean) {
  const c = CURRENCIES.find(x => x.code === currency) ?? CURRENCIES[0];
  const value = usd * c.rate;
  if (c.code === 'JPY') return `${c.symbol}${Math.round(value).toLocaleString()}`;
  const formatted = (monthly ? value : value / 12).toFixed(c.rate > 10 ? 0 : 2);
  return `${c.symbol}${formatted}`;
}
