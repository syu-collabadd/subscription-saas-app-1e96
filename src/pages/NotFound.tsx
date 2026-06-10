import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';

export default function NotFound() {
  return (
    <>
      <Helmet><title>Page not found — CloudSync</title></Helmet>
      <Navbar />
      <main className="container-app py-24 text-center">
        <h1 className="text-5xl font-extrabold text-ink-950">404</h1>
        <p className="mt-3 text-ink-600">That page took a wrong turn at the router.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">Back home</Link>
      </main>
    </>
  );
}
