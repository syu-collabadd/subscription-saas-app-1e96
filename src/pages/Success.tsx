import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function Success() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');

  return (
    <>
      <Helmet><title>Welcome to Pro — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-20 max-w-2xl text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
          <CheckCircle2 size={32} />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold text-ink-950">You’re in. Welcome aboard!</h1>
        <p className="mt-3 text-ink-600">
          Your subscription is active. We just sent a confirmation SMS via Twilio to the phone number on file.
        </p>
        {sessionId && <p className="mt-2 text-xs text-ink-500">Session: <code>{sessionId}</code></p>}
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/dashboard" className="btn-primary btn-lg">Go to dashboard <ArrowRight size={16} /></Link>
        </div>
      </main>
    </>
  );
}
