import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CTA() {
  return (
    <section className="container-app py-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-600 to-violet-700 p-10 md:p-14 text-center text-white">
        <div className="absolute inset-0 -z-0 opacity-30 bg-mesh-dark" />
        <h2 className="relative text-3xl md:text-4xl font-extrabold tracking-tight">Start shipping with your global team today</h2>
        <p className="relative mt-3 text-white/85 max-w-2xl mx-auto">
          Free 14-day Pro trial. No credit card required. Cancel anytime.
        </p>
        <div className="relative mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/signup" className="btn bg-white text-ink-900 hover:bg-ink-50 btn-lg">Create account <ArrowRight size={16} /></Link>
          <a href="mailto:sales@cloudsync.io" className="btn border border-white/30 text-white hover:bg-white/10 btn-lg">Contact sales</a>
        </div>
      </div>
    </section>
  );
}
