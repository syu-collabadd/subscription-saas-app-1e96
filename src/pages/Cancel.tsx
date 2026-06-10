import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import { X } from 'lucide-react';

export default function Cancel() {
  return (
    <>
      <Helmet><title>Checkout canceled — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-20 max-w-2xl text-center">
        <div className="w-16 h-16 rounded-full bg-ink-100 text-ink-600 mx-auto flex items-center justify-center">
          <X size={32} />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold text-ink-950">Checkout canceled</h1>
        <p className="mt-3 text-ink-600">No charges were made. You can pick a plan anytime from the dashboard.</p>
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/dashboard" className="btn-primary">Back to dashboard</Link>
          <Link to="/#pricing" className="btn-secondary">View plans</Link>
        </div>
      </main>
    </>
  );
}
