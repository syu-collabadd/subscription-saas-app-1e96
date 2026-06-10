import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import { auth } from '../lib/supabase';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      await auth.resetPassword(email);
      setDone(true);
    } catch (e: any) {
      setErr(e.message || 'Reset failed');
    } finally { setLoading(false); }
  }

  return (
    <>
      <Helmet><title>Reset password — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-16 max-w-md">
        <h1 className="text-3xl font-extrabold text-ink-950">Reset your password</h1>
        <p className="mt-2 text-ink-600">Enter your email and we’ll send you a reset link.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4 card p-6">
          {err && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{err}</span>
            </div>
          )}
          {done && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>If an account exists for <strong>{email}</strong>, a reset link is on its way.</span>
            </div>
          )}
          <div>
            <label className="label">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="you@company.com" />
          </div>
          <button type="submit" disabled={loading || done} className="btn-primary w-full">
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Send reset link'}
          </button>
          <p className="text-sm text-center text-ink-600">
            Remembered? <Link to="/login" className="text-brand-600 hover:underline font-medium">Back to log in</Link>
          </p>
        </form>
      </main>
    </>
  );
}
