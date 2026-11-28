import { AuthUserSummary } from '../components/Dashboard';

const ACCOUNTS_STORAGE_KEY = 'quicktask_accounts_v1';
const SESSION_STORAGE_KEY = 'quicktask_session_v1';

interface StoredAccount {
  id: string;
  fullName: string;
  email: string;
  password: string;
  provider: 'email' | 'google';
  createdAt: string;
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function setSession(user: AuthUserSummary): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function toSummary(account: StoredAccount): AuthUserSummary {
  return {
    uid: account.id,
    displayName: account.fullName,
    email: account.email,
    photoURL: null,
  };
}

function generateAccountId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getCurrentSession(): AuthUserSummary | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.uid === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return parsed as AuthUserSummary;
    }
    return null;
  } catch {
    return null;
  }
}

export function signUpLocalAccount(
  fullName: string,
  email: string,
  password: string
): { ok: true; user: AuthUserSummary } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = fullName.trim();
  const accounts = loadAccounts();

  const existing = accounts.find(
    (acc) => acc.email.toLowerCase() === normalizedEmail
  );
  if (existing) {
    return {
      ok: false,
      error: 'An account with this email already exists. Try logging in instead.',
    };
  }

  const newAccount: StoredAccount = {
    id: generateAccountId(),
    fullName: trimmedName,
    email: normalizedEmail,
    password,
    provider: 'email',
    createdAt: new Date().toISOString(),
  };

  saveAccounts([...accounts, newAccount]);
  const summary = toSummary(newAccount);
  setSession(summary);
  return { ok: true, user: summary };
}

export function loginLocalAccount(
  email: string,
  password: string
): { ok: true; user: AuthUserSummary } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = loadAccounts();

  const account = accounts.find(
    (acc) => acc.email.toLowerCase() === normalizedEmail
  );

  if (!account) {
    return {
      ok: false,
      error: 'No account found with this email. Please sign up first.',
    };
  }

  if (account.provider === 'google' && !account.password) {
    return {
      ok: false,
      error: 'This account uses Google sign-in. Click "Continue with Google" below.',
    };
  }

  if (account.password !== password) {
    return {
      ok: false,
      error: 'Incorrect password. Please check your password and try again.',
    };
  }

  const summary = toSummary(account);
  setSession(summary);
  return { ok: true, user: summary };
}

export function loginWithGoogleDemo(): AuthUserSummary {
  const demoEmail = 'alex.morgan@gmail.com';
  const accounts = loadAccounts();
  let account = accounts.find(
    (acc) => acc.email.toLowerCase() === demoEmail
  );

  if (!account) {
    account = {
      id: generateAccountId(),
      fullName: 'Alex Morgan',
      email: demoEmail,
      password: '',
      provider: 'google',
      createdAt: new Date().toISOString(),
    };
    saveAccounts([...accounts, account]);
  }

  const summary = toSummary(account);
  setSession(summary);
  return summary;
}

export function resetLocalPassword(
  email: string,
  newPassword: string
): { ok: true } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = loadAccounts();
  const index = accounts.findIndex(
    (acc) => acc.email.toLowerCase() === normalizedEmail
  );

  if (index === -1) {
    return {
      ok: false,
      error: 'No account found with that email address.',
    };
  }

  const updated = [...accounts];
  updated[index] = {
    ...updated[index],
    password: newPassword,
    provider: 'email',
  };
  saveAccounts(updated);
  return { ok: true };
}

export function logoutLocalSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
