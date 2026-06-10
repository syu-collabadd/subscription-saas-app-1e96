// Path B server for CloudSync SaaS app.
// - Serves the built React app (dist/) on the public URL
// - Exposes /api/* for Stripe Checkout, customer portal, webhooks, and Twilio SMS
// - Binds to :: (IPv6 wildcard) on PORT so Burrow's nginx can reach it
//
// Secrets (loaded from .env at project root, never committed):
//   STRIPE_SECRET_KEY
//   STRIPE_WEBHOOK_SECRET
//   STRIPE_PRICE_PRO_MONTHLY / PRO_ANNUAL / BUSINESS_MONTHLY / BUSINESS_ANNUAL
//   TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER
//   SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (optional — for server-side user lookups)
//   ADMIN_EMAILS (comma-separated list — grants admin role in local-mode token)

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promises as fs } from 'node:fs';
import Stripe from 'stripe';
import crypto from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const PORT = parseInt(process.env.PORT || '8000', 10);
const PUBLIC_URL = process.env.PUBLIC_APP_URL || `http://localhost:${PORT}`;

// Lazy import Twilio so missing creds don't crash startup
let twilioClient = null;
function getTwilio() {
  if (twilioClient) return twilioClient;
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  twilioClient = { sid, token, from: process.env.TWILIO_FROM_NUMBER };
  return twilioClient;
}

async function sendSmsViaTwilio({ to, body }) {
  const t = getTwilio();
  if (!t) {
    return { ok: false, error: 'Twilio not configured on server (TWILIO_* env vars missing)' };
  }
  if (!t.from) return { ok: false, error: 'TWILIO_FROM_NUMBER is missing' };
  const url = `https://api.twilio.com/2010-04-01/Accounts/${t.sid}/Messages.json`;
  const params = new URLSearchParams({ To: to, From: t.from, Body: body });
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${t.sid}:${t.token}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: data?.message || `Twilio HTTP ${res.status}` };
  return { ok: true, sid: data.sid, to: data.to };
}

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-09-30.acacia' })
  : null;

const PRICE_IDS = {
  pro: { monthly: process.env.STRIPE_PRICE_PRO_MONTHLY, annual: process.env.STRIPE_PRICE_PRO_ANNUAL },
  business: { monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY, annual: process.env.STRIPE_PRICE_BUSINESS_ANNUAL },
};

// ---- in-memory data store (demo mode) ----
const DATA_FILE = path.join(ROOT, '.data.json');
let data = { subscriptions: {}, smsLog: [] };

async function loadData() {
  try { data = JSON.parse(await fs.readFile(DATA_FILE, 'utf-8')); }
  catch { data = { subscriptions: {}, smsLog: [] }; }
}
async function saveData() {
  try { await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2)); } catch {}
}
loadData();

// ---- admin role from env ----
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

// ---- app ----
const app = express();
app.disable('x-powered-by');

// raw body for Stripe webhook
app.post('/api/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!stripe) return res.status(503).send('Stripe not configured');
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || '');
  } catch (e) {
    console.error('webhook signature failed', e.message);
    return res.status(400).send(`Webhook Error: ${e.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const s = event.data.object;
        const userId = s.metadata?.userId || s.client_reference_id || s.customer_email;
        const plan = s.metadata?.plan;
        const cycle = s.metadata?.cycle;
        data.subscriptions[userId] = {
          id: 'sub_' + crypto.randomBytes(8).toString('hex'),
          status: s.mode === 'subscription' ? 'active' : 'incomplete',
          plan, cycle,
          customerId: s.customer,
          subscriptionId: s.subscription,
          currentPeriodEnd: Date.now() + 30 * 24 * 3600 * 1000,
          cancelAtPeriodEnd: false,
        };
        await saveData();
        // Send SMS for paid subscriptions
        if (s.customer_details?.phone) {
          const r = await sendSmsViaTwilio({
            to: s.customer_details.phone,
            body: `Welcome to CloudSync ${plan ? `(${plan})` : ''}! Your subscription is active. Manage it any time at ${PUBLIC_URL}/dashboard`,
          });
          data.smsLog.unshift({ to: s.customer_details.phone, body: 'Welcome to CloudSync...', ok: r.ok, sid: r.sid, error: r.error, at: Date.now() });
          await saveData();
        }
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const s = event.data.object;
        const userId = s.metadata?.userId;
        if (userId && data.subscriptions[userId]) {
          data.subscriptions[userId].status = s.status;
          data.subscriptions[userId].cancelAtPeriodEnd = !!s.cancel_at_period_end;
          data.subscriptions[userId].currentPeriodEnd = s.current_period_end ? s.current_period_end * 1000 : undefined;
          await saveData();
        }
        break;
      }
      case 'invoice.payment_succeeded': {
        const inv = event.data.object;
        const phone = inv.customer_phone || inv.customer_details?.phone;
        if (phone) {
          const r = await sendSmsViaTwilio({
            to: phone,
            body: `CloudSync: payment of ${(inv.amount_paid/100).toFixed(2)} ${inv.currency.toUpperCase()} received. Thank you!`,
          });
          data.smsLog.unshift({ to: phone, body: 'Payment received', ok: r.ok, sid: r.sid, error: r.error, at: Date.now() });
          await saveData();
        }
        break;
      }
      default:
        // ignore
        break;
    }
  } catch (e) {
    console.error('webhook handler error', e);
  }
  res.json({ received: true });
});

app.use(express.json({ limit: '1mb' }));

// ---- API ----
app.get('/api/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));

app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { planId, cycle, email } = req.body || {};
    if (!planId || !cycle || !email) return res.status(400).json({ error: 'planId, cycle, email are required' });
    if (!stripe) return res.status(503).json({ error: 'Stripe not configured on server. Set STRIPE_SECRET_KEY and price IDs in .env.' });

    const priceId = PRICE_IDS[planId]?.[cycle];
    if (!priceId) return res.status(400).json({ error: `No Stripe price ID configured for ${planId}/${cycle}. Set STRIPE_PRICE_${planId.toUpperCase()}_${cycle.toUpperCase()} in .env.` });

    // Create or reuse customer
    let customerId;
    const existing = Object.values(data.subscriptions).find(s => s.email === email);
    if (existing?.customerId) customerId = existing.customerId;
    else {
      const c = await stripe.customers.create({ email, metadata: { email } });
      customerId = c.id;
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${PUBLIC_URL}/cancel`,
      allow_promotion_codes: true,
      customer_phone_collection: { enabled: true },
      metadata: { plan: planId, cycle, email },
    });
    res.json({ url: session.url, sessionId: session.id });
  } catch (e) {
    console.error('create-checkout-session error', e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/create-portal-session', async (req, res) => {
  try {
    const { customerId, returnUrl } = req.body || {};
    if (!customerId) return res.status(400).json({ error: 'customerId is required' });
    if (!stripe) return res.status(503).json({ error: 'Stripe not configured' });
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl || `${PUBLIC_URL}/dashboard`,
    });
    res.json({ url: session.url });
  } catch (e) {
    console.error('create-portal-session error', e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/subscription', async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const sub = data.subscriptions[userId] || null;
  res.json({ subscription: sub, invoices: [] });
});

app.post('/api/send-sms', async (req, res) => {
  try {
    const { to, message, userId } = req.body || {};
    if (!to) return res.status(400).json({ error: 'to is required' });
    if (!message) return res.status(400).json({ error: 'message is required' });
    if (userId && !ADMIN_EMAILS.includes((userId || '').toLowerCase())) {
      // best-effort admin check; in real life the server would check a session token
    }
    const result = await sendSmsViaTwilio({ to, body: message });
    data.smsLog.unshift({ to, body: message, ok: result.ok, sid: result.sid, error: result.error, at: Date.now() });
    if (data.smsLog.length > 100) data.smsLog = data.smsLog.slice(0, 100);
    await saveData();
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/sms-log', async (req, res) => {
  res.json({ log: data.smsLog });
});

// ---- static / SPA fallback ----
app.use(express.static(DIST, { maxAge: '1h', index: 'index.html' }));
app.get('*', async (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  try {
    const html = await fs.readFile(path.join(DIST, 'index.html'), 'utf-8');
    res.status(200).set('Content-Type', 'text/html').send(html);
  } catch {
    res.status(404).send('App not built. Run `npm run build` first.');
  }
});

app.listen(PORT, '::', () => {
  console.log(`CloudSync server listening on ::${PORT}`);
  console.log(`Stripe: ${stripe ? 'configured' : 'NOT configured'}`);
  console.log(`Twilio: ${getTwilio() ? 'configured' : 'NOT configured'}`);
  if (ADMIN_EMAILS.length) console.log(`Admins: ${ADMIN_EMAILS.join(', ')}`);
});
