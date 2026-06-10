import { Link } from 'react-router-dom';
import { Twitter, Github, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-ink-50 mt-24">
      <div className="container-app py-14 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <Link to="/" className="flex items-center gap-2 font-bold text-ink-900">
            <span className="inline-block w-7 h-7 rounded-md bg-gradient-to-br from-brand-500 to-violet-600" />
            CloudSync
          </Link>
          <p className="mt-3 text-sm text-ink-600 max-w-xs">
            Global team coordination for fast-moving startups. Real-time dashboards, SMS alerts, and Stripe-powered billing.
          </p>
          <div className="flex gap-3 mt-4 text-ink-500">
            <a href="https://twitter.com" aria-label="Twitter" className="hover:text-ink-900"><Twitter size={18} /></a>
            <a href="https://github.com" aria-label="GitHub" className="hover:text-ink-900"><Github size={18} /></a>
            <a href="https://linkedin.com" aria-label="LinkedIn" className="hover:text-ink-900"><Linkedin size={18} /></a>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900 mb-3">Product</h4>
          <ul className="space-y-2 text-sm text-ink-600">
            <li><a href="/#features">Features</a></li>
            <li><a href="/#pricing">Pricing</a></li>
            <li><a href="/#faq">FAQ</a></li>
            <li><Link to="/signup">Sign up</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900 mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-ink-600">
            <li><a href="#">About</a></li>
            <li><a href="#">Careers</a></li>
            <li><a href="#">Press</a></li>
            <li><a href="#">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900 mb-3">Legal</h4>
          <ul className="space-y-2 text-sm text-ink-600">
            <li><a href="#">Privacy</a></li>
            <li><a href="#">Terms</a></li>
            <li><a href="#">Security</a></li>
            <li><a href="#">DPA</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-200/70">
        <div className="container-app py-5 text-xs text-ink-500 flex flex-col sm:flex-row gap-2 sm:justify-between">
          <p>© {new Date().getFullYear()} CloudSync, Inc. All rights reserved.</p>
          <p>Built with React, Supabase, Stripe, and Twilio.</p>
        </div>
      </div>
    </footer>
  );
}
