import React from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anon);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anon!)
  : null;

export type AuthUser = {
  id: string;
  email: string;
  isAdmin?: boolean;
};

const LS_KEY = 'cs_auth_user';
const LS_USERS = 'cs_auth_users';

type StoredUser = { id: string; email: string; password: string; phone?: string; isAdmin?: boolean; createdAt: number };

function readUsers(): StoredUser[] {
  try { return JSON.parse(localStorage.getItem(LS_USERS) || '[]'); } catch { return []; }
}
function writeUsers(users: StoredUser[]) {
  localStorage.setItem(LS_USERS, JSON.stringify(users));
}
function readCurrentUser(): AuthUser | null {
  try { const v = localStorage.getItem(LS_KEY); return v ? JSON.parse(v) : null; } catch { return null; }
}
function writeCurrentUser(user: AuthUser | null) {
  if (user) localStorage.setItem(LS_KEY, JSON.stringify(user));
  else localStorage.removeItem(LS_KEY);
  window.dispatchEvent(new Event('cs:auth-change'));
}

export const auth = {
  async signUp({ email, password, phone }: { email: string; password: string; phone?: string }): Promise<AuthUser> {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({ email, password, phone });
      if (error) throw error;
      const user: AuthUser = { id: data.user!.id, email: data.user!.email!, isAdmin: false };
      writeCurrentUser(user);
      return user;
    }
    const users = readUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with that email already exists');
    }
    const u: StoredUser = { id: crypto.randomUUID(), email, password, phone, isAdmin: false, createdAt: Date.now() };
    users.push(u);
    writeUsers(users);
    const authUser: AuthUser = { id: u.id, email: u.email, isAdmin: false };
    writeCurrentUser(authUser);
    return authUser;
  },
  async signIn({ email, password }: { email: string; password: string }): Promise<AuthUser> {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const user: AuthUser = { id: data.user!.id, email: data.user!.email!, isAdmin: false };
      writeCurrentUser(user);
      return user;
    }
    const users = readUsers();
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) throw new Error('Invalid email or password');
    const authUser: AuthUser = { id: u.id, email: u.email, isAdmin: !!u.isAdmin };
    writeCurrentUser(authUser);
    return authUser;
  },
  async signOut() {
    if (supabase) await supabase.auth.signOut();
    writeCurrentUser(null);
  },
  async resetPassword(email: string) {
    if (supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/login' });
      if (error) throw error;
      return;
    }
    const users = readUsers();
    if (!users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('No account found with that email');
    }
  },
  async updatePhone(phone: string) {
    const cur = readCurrentUser();
    if (!cur) throw new Error('Not signed in');
    if (supabase) {
      const { error } = await supabase.auth.updateUser({ phone });
      if (error) throw error;
    } else {
      const users = readUsers();
      const idx = users.findIndex(u => u.id === cur.id);
      if (idx >= 0) { users[idx].phone = phone; writeUsers(users); }
    }
  },
  getCurrent(): AuthUser | null {
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) {
          const cur = readCurrentUser();
          if (!cur || cur.id !== data.user.id) {
            writeCurrentUser({ id: data.user.id, email: data.user.email!, isAdmin: false });
          }
        }
      });
    }
    return readCurrentUser();
  },
  isAdmin(user: AuthUser | null): boolean {
    return !!user?.isAdmin;
  },
};

export function useCurrentUser() {
  const [user, setUser] = React.useState<AuthUser | null>(() => auth.getCurrent());
  React.useEffect(() => {
    const onChange = () => setUser(auth.getCurrent());
    window.addEventListener('cs:auth-change', onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener('cs:auth-change', onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);
  return user;
}
