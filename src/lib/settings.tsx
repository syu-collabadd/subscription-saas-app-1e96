import { CURRENCIES, Currency } from './plans';
import React, { createContext, useContext, useEffect, useState } from 'react';

const KEY = 'cs_settings';
const TZ_KEY = 'cs_tz';

export type Settings = { currency: Currency; timezone: string };

function detectTimezone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
}

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { currency: 'USD', timezone: detectTimezone() };
}

type Ctx = { settings: Settings; setSettings: (s: Settings) => void; tz: string };
const SettingsContext = createContext<Ctx>({ settings: load(), setSettings: () => {}, tz: detectTimezone() });

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>(() => load());
  const tz = s.timezone || detectTimezone();
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(s));
    localStorage.setItem(TZ_KEY, tz);
    document.documentElement.dataset.currency = s.currency;
    document.documentElement.dataset.tz = tz;
  }, [s, tz]);
  return (
    <SettingsContext.Provider value={{ settings: s, setSettings: setS, tz }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}

export function formatCurrency(amountUsd: number, currency: Currency) {
  const c = CURRENCIES.find(x => x.code === currency) ?? CURRENCIES[0];
  const value = amountUsd * c.rate;
  return c.symbol + (c.code === 'JPY' ? Math.round(value).toLocaleString() : value.toFixed(2));
}

export function formatInTimezone(iso: string | number | Date, tz: string, opts?: Intl.DateTimeFormatOptions) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', { timeZone: tz, ...opts });
}
