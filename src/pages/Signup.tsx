import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import { auth, isSupabaseConfigured } from '../lib/supabase';
import { createCheckoutSession } from '../lib/api';
import { PLANS } from '../lib/plans';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const [params] = useSearchParams();
  const plan = params.get('plan') as 'pro' | 'business' | null;
  const cycle = (params.get('cycle') as 'monthly' | 'annual' | null) || 'monthly';

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      const user = await auth.signUp({ email, password, phone });
      if (plan) {
        const { url } = await createCheckoutSession({ planId: plan, cycle, email: user.email });
        window.location.href = url;
      } else {
        nav('/dashboard');
      }
    } catch (e: any) {
      setErr(e.message || 'Sign-up failed');
    } finally { setLoading(false); }
  }

  return (
    <>
      <Helmet><title>Sign up — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-16 max-w-md">
        <h1 className="text-3xl font-extrabold text-ink-950">Create your account</h1>
        <p className="mt-2 text-ink-600">
          {plan
            ? `You’re signing up for the ${PLANS.find(p => p.id === plan)?.name} plan (${cycle}).`
            : 'Start your 14-day free Pro trial. No credit card required.'}
        </p>
        {!isSupabaseConfigured && (
          <div className="mt-5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm">
            <strong>Demo mode:</strong> Supabase is not configured. Accounts created here live in this browser only.
          </div>
        )}
        <form onSubmit={onSubmit} className="mt-6 space-y-4 card p-6">
          {err && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{err}</span>
            </div>
          )}
          <div>
            <label className="label">Work email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="you@company.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} className="input" placeholder="At least 6 characters" />
          </div>
          <div>
            <label className="label">Phone (for SMS alerts)</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="input" placeholder="+1 555 123 4567" />
            <p className="text-xs text-ink-500 mt-1">We use this to send you a Twilio SMS on signup and successful payments.</p>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={16} className="animate-spin" /> : plan ? 'Continue to payment' : 'Create account'}
          </button>
          <p className="text-sm text-center text-ink-600">
            Already have an account? <Link to="/login" className="text-brand-600 hover:underline font-medium">Log in</Link>
          </p>
        </form>
        <p className="text-xs text-ink-500 text-center mt-4">
          By signing up, you agree to our <a href="#" className="underline">Terms</a> and <a href="#" className="underline">Privacy Policy</a>.
        </p>
      </main>
    </>
  );
}
