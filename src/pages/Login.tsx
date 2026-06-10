import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import { auth, isSupabaseConfigured } from '../lib/supabase';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/dashboard';

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      await auth.signIn({ email, password });
      nav(next);
    } catch (e: any) {
      setErr(e.message || 'Sign-in failed');
    } finally { setLoading(false); }
  }

  return (
    <>
      <Helmet><title>Log in — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-16 max-w-md">
        <h1 className="text-3xl font-extrabold text-ink-950">Welcome back</h1>
        <p className="mt-2 text-ink-600">Log in to your CloudSync account.</p>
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
            <label className="label">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="you@company.com" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="label !mb-0">Password</label>
              <Link to="/reset" className="text-xs text-brand-600 hover:underline">Forgot?</Link>
            </div>
            <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} className="input mt-1.5" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Log in'}
          </button>
          <p className="text-sm text-center text-ink-600">
            New here? <Link to="/signup" className="text-brand-600 hover:underline font-medium">Create an account</Link>
          </p>
        </form>
      </main>
    </>
  );
}
