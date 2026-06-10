import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Pricing from '../components/Pricing';
import FAQ from '../components/FAQ';
import CTA from '../components/CTA';
import Footer from '../components/Footer';
import { Helmet } from 'react-helmet-async';

export default function Landing() {
  return (
    <>
      <Helmet>
        <title>CloudSync — Build and ship with your global team</title>
        <meta name="description" content="Subscription-based team coordination for fast-moving startups. Real-time dashboards, SMS alerts via Twilio, multi-currency billing via Stripe." />
        <link rel="canonical" href="/" />
      </Helmet>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Pricing />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
