export type CheckoutSessionResponse = { url: string; sessionId: string };
export type PortalResponse = { url: string };
export type SmsResponse = { ok: boolean; sid?: string; to?: string; message?: string };

const API_BASE = import.meta.env.VITE_API_BASE || '';

async function jsonRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API_BASE + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const text = await res.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!res.ok) {
    const msg = (body && body.error) || (typeof body === 'string' ? body : `Request failed (${res.status})`);
    throw new Error(msg);
  }
  return body as T;
}

export async function createCheckoutSession(opts: {
  planId: 'pro' | 'business';
  cycle: 'monthly' | 'annual';
  email: string;
  customerId?: string;
}): Promise<CheckoutSessionResponse> {
  return jsonRequest('/api/create-checkout-session', {
    method: 'POST',
    body: JSON.stringify(opts),
  });
}

export async function createPortalSession(opts: { customerId: string; returnUrl?: string }): Promise<PortalResponse> {
  return jsonRequest('/api/create-portal-session', {
    method: 'POST',
    body: JSON.stringify(opts),
  });
}

export async function sendTestSms(opts: { to: string; message?: string; userId?: string }): Promise<SmsResponse> {
  return jsonRequest('/api/send-sms', { method: 'POST', body: JSON.stringify(opts) });
}

export async function getSubscription(userId: string) {
  return jsonRequest<{ subscription: any | null; invoices: any[] }>(`/api/subscription?userId=${encodeURIComponent(userId)}`);
}
