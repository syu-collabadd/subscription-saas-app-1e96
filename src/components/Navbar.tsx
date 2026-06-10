import { Link, useLocation } from 'react-router-dom';
import { useCurrentUser } from '../lib/supabase';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const user = useCurrentUser();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const isDashboard = loc.pathname.startsWith('/dashboard') || loc.pathname.startsWith('/admin');
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-ink-100">
      <div className="container-app flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-ink-900">
          <span className="inline-block w-7 h-7 rounded-md bg-gradient-to-br from-brand-500 to-violet-600" />
          <span>CloudSync</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          <a href="/#features" className="btn-ghost">Features</a>
          <a href="/#pricing" className="btn-ghost">Pricing</a>
          <a href="/#faq" className="btn-ghost">FAQ</a>
        </nav>
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <Link to={isDashboard ? '/dashboard' : '/dashboard'} className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/signup" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
        <button onClick={() => setOpen(o => !o)} className="md:hidden p-2 rounded-md text-ink-700">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-ink-100 bg-white">
          <div className="container-app py-3 flex flex-col gap-1">
            <a href="/#features" className="btn-ghost justify-start">Features</a>
            <a href="/#pricing" className="btn-ghost justify-start">Pricing</a>
            <a href="/#faq" className="btn-ghost justify-start">FAQ</a>
            {user ? (
              <Link to="/dashboard" className="btn-primary mt-2">Dashboard</Link>
            ) : (
              <div className="flex gap-2 mt-2">
                <Link to="/login" className="btn-secondary flex-1">Log in</Link>
                <Link to="/signup" className="btn-primary flex-1">Get started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
