import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import { useCurrentUser } from '../lib/supabase';
import { sendTestSms } from '../lib/api';
import { AlertCircle, CheckCircle2, Loader2, MessageSquare, ShieldCheck } from 'lucide-react';

export default function Admin() {
  const user = useCurrentUser();
  const nav = useNavigate();
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('Hello from CloudSync! This is a test SMS via Twilio.');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; sid?: string; error?: string } | null>(null);

  if (!user) { nav('/login?next=/admin'); return null; }
  if (!user.isAdmin) {
    return (
      <>
        <Helmet><title>Admin — CloudSync</title></Helmet>
        <Navbar />
        <main className="container-app py-20 max-w-md text-center">
          <ShieldCheck className="mx-auto text-amber-500" size={32} />
          <h1 className="mt-4 text-2xl font-bold text-ink-950">Admin access required</h1>
          <p className="mt-2 text-ink-600">You need an admin role to view this page.</p>
          <Link to="/dashboard" className="btn-primary mt-6 inline-flex">Back to dashboard</Link>
        </main>
      </>
    );
  }

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    setResult(null); setLoading(true);
    try {
      const r = await sendTestSms({ to: phone, message, userId: user!.id });
      setResult({ ok: r.ok, sid: r.sid });
    } catch (e: any) {
      setResult({ ok: false, error: e.message });
    } finally { setLoading(false); }
  }

  return (
    <>
      <Helmet><title>Admin — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-10 max-w-3xl">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-brand-600" />
          <h1 className="text-2xl font-extrabold text-ink-950">Admin · SMS panel</h1>
        </div>
        <p className="mt-1 text-ink-600">Send a test SMS via Twilio to verify the integration.</p>

        <form onSubmit={onSend} className="mt-6 card p-6 space-y-4">
          {result?.ok && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>SMS sent successfully{result.sid ? ` · SID <code className="text-xs">{result.sid}</code>` : ''}.</span>
            </div>
          )}
          {result && !result.ok && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{result.error}</span>
            </div>
          )}
          <div>
            <label className="label">Phone number (E.164)</label>
            <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className="input" placeholder="+14155552671" />
            <p className="text-xs text-ink-500 mt-1">Include country code, e.g. +1 for US, +44 for UK.</p>
          </div>
          <div>
            <label className="label">Message</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} className="input" maxLength={320} />
            <p className="text-xs text-ink-500 mt-1">{message.length}/320 characters</p>
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <><MessageSquare size={14} /> Send test SMS</>}
          </button>
        </form>

        <div className="mt-6 text-xs text-ink-500">
          Requires <code className="bg-ink-100 px-1 rounded">TWILIO_*</code> env vars on the server.
          Without them, the server will return a 503 with setup instructions.
        </div>
      </main>
    </>
  );
}
