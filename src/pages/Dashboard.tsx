import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import { useCurrentUser, auth } from '../lib/supabase';
import { getSubscription, createPortalSession, createCheckoutSession } from '../lib/api';
import { useSettings, formatInTimezone } from '../lib/settings';
import { PLANS } from '../lib/plans';
import { AlertCircle, CreditCard, ExternalLink, Loader2, LogOut, MessageSquare, Settings, ShieldCheck } from 'lucide-react';

type Sub = {
  id: string;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | null;
  plan: 'pro' | 'business' | null;
  cycle: 'monthly' | 'annual' | null;
  currentPeriodEnd?: number;
  cancelAtPeriodEnd?: boolean;
  customerId?: string;
};

const LS_SUB = 'cs_subscription';

export default function Dashboard() {
  const user = useCurrentUser();
  const nav = useNavigate();
  const { tz } = useSettings();
  const [sub, setSub] = useState<Sub | null>(() => {
    try { const v = localStorage.getItem(LS_SUB); return v ? JSON.parse(v) : null; } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!user) { nav('/login?next=/dashboard'); return; }
    setLoading(true);
    getSubscription(user.id)
      .then(({ subscription }) => {
        if (subscription) {
          setSub(subscription);
          localStorage.setItem(LS_SUB, JSON.stringify(subscription));
        } else {
          setSub(null);
        }
      })
      .catch(e => setErr(e.message))
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (!user) return null;

  async function openPortal() {
    if (!sub?.customerId) { setErr('No Stripe customer yet — finish checkout first.'); return; }
    setActionLoading(true);
    try {
      const { url } = await createPortalSession({ customerId: sub.customerId });
      window.location.href = url;
    } catch (e: any) { setErr(e.message); }
    finally { setActionLoading(false); }
  }

  async function startCheckout(planId: 'pro' | 'business', cycle: 'monthly' | 'annual') {
    setActionLoading(true);
    try {
      const { url } = await createCheckoutSession({ planId, cycle, email: user!.email });
      window.location.href = url;
    } catch (e: any) { setErr(e.message); }
    finally { setActionLoading(false); }
  }

  async function signOut() {
    await auth.signOut();
    nav('/');
  }

  const plan = sub?.plan ? PLANS.find(p => p.id === sub.plan) : null;

  return (
    <>
      <Helmet><title>Dashboard — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-10 max-w-5xl">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl font-extrabold text-ink-950">Welcome back, {user.email.split('@')[0]}</h1>
            <p className="text-ink-600 mt-1">Manage your subscription, billing, and notifications.</p>
          </div>
          <div className="flex items-center gap-2">
            {user.isAdmin && <Link to="/admin" className="btn-secondary"><ShieldCheck size={16} /> Admin</Link>}
            <button onClick={signOut} className="btn-secondary"><LogOut size={16} /> Sign out</button>
          </div>
        </div>

        {err && (
          <div className="mt-6 flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{err}</span>
          </div>
        )}

        {loading ? (
          <div className="mt-10 flex justify-center"><Loader2 className="animate-spin text-ink-500" /></div>
        ) : sub && sub.status && plan ? (
          <>
            <section className="mt-8 grid md:grid-cols-3 gap-4">
              <div className="card p-5">
                <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold">Plan</div>
                <div className="mt-1.5 text-xl font-bold text-ink-950">{plan.name}</div>
                <div className="text-sm text-ink-600 capitalize">{sub.cycle} billing</div>
              </div>
              <div className="card p-5">
                <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold">Status</div>
                <div className="mt-1.5 text-xl font-bold text-ink-950 capitalize flex items-center gap-2">
                  {sub.status === 'active' || sub.status === 'trialing' ? (
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                  ) : sub.status === 'past_due' ? (
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-500" />
                  ) : (
                    <span className="inline-block w-2 h-2 rounded-full bg-red-500" />
                  )}
                  {sub.status}
                </div>
                {sub.cancelAtPeriodEnd && <div className="text-xs text-amber-700 mt-1">Cancels at period end</div>}
              </div>
              <div className="card p-5">
                <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold">Next billing date</div>
                <div className="mt-1.5 text-xl font-bold text-ink-950">
                  {sub.currentPeriodEnd ? formatInTimezone(sub.currentPeriodEnd, tz, { dateStyle: 'medium' }) : '—'}
                </div>
                <div className="text-xs text-ink-500 mt-0.5">{tz}</div>
              </div>
            </section>

            <section className="mt-6 card p-6">
              <div className="flex items-center gap-2 mb-2 text-ink-900 font-semibold"><CreditCard size={18} /> Manage subscription</div>
              <p className="text-sm text-ink-600">Update payment methods, switch plans, or cancel — handled securely by Stripe.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={openPortal} disabled={actionLoading} className="btn-primary">
                  {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <><ExternalLink size={14} /> Open customer portal</>}
                </button>
              </div>
            </section>
          </>
        ) : (
          <section className="mt-8 card p-8 text-center">
            <h2 className="text-xl font-bold text-ink-950">No active subscription</h2>
            <p className="mt-2 text-ink-600">Choose a plan below to unlock SMS alerts, multi-currency billing, and priority support.</p>
            <div className="mt-6 grid sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
              {PLANS.filter(p => p.id !== 'free').map(p => (
                <div key={p.id} className="card p-5 text-left">
                  <div className="font-semibold text-ink-900">{p.name}</div>
                  <div className="text-sm text-ink-600">${p.monthlyUsd}/mo · ${p.annualUsd}/yr</div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => startCheckout(p.id as any, 'monthly')} disabled={actionLoading} className="btn-primary flex-1">Monthly</button>
                    <button onClick={() => startCheckout(p.id as any, 'annual')} disabled={actionLoading} className="btn-secondary flex-1">Annual</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-8 grid md:grid-cols-2 gap-4">
          <div className="card p-6">
            <div className="flex items-center gap-2 text-ink-900 font-semibold"><MessageSquare size={18} /> SMS notifications</div>
            <p className="text-sm text-ink-600 mt-1">We use Twilio to send a text on signup and on every successful payment.</p>
            <Link to="/dashboard" className="mt-3 inline-flex text-sm text-brand-600 hover:underline">Update phone number →</Link>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-2 text-ink-900 font-semibold"><Settings size={18} /> Preferences</div>
            <p className="text-sm text-ink-600 mt-1">Timezone: <code className="text-xs bg-ink-100 rounded px-1.5 py-0.5">{tz}</code></p>
            <p className="text-sm text-ink-600 mt-1">Currency: {(() => {
              try { return JSON.parse(localStorage.getItem('cs_settings') || '{}').currency || 'USD'; } catch { return 'USD'; }
            })()}</p>
          </div>
        </section>
      </main>
    </>
  );
}
