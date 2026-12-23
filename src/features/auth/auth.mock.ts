import type { User } from "@/types";
import type { AuthApiContract, AuthResult } from "./auth.api";

// ─── Demo Credentials (exposed to Login & Signup pages in demo mode) ─────────
export const DEMO_CREDENTIALS = {
  name: "Demo User",
  email: "demo@modelgateway.dev",
  password: "demo12345",
} as const;

export const DEMO_TOKEN_PREFIX = "demo_token_";

const DEMO_USERS_STORAGE_KEY = "mg_demo_users";
const DEMO_SESSION_USER_KEY = "mg_demo_session_user";

// Brief simulated latency so form loading states feel responsive without lag.
const MOCK_DELAY_MS = 180;

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function buildUserId(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (normalized === DEMO_CREDENTIALS.email) {
    return "demo-user-default";
  }
  const slug = normalized.replace(/[^a-z0-9]/g, "_").slice(0, 32);
  return `demo-user-${slug || "guest"}`;
}

function deriveDisplayName(email: string): string {
  const localPart = email.split("@")[0]?.trim();
  if (!localPart) return DEMO_CREDENTIALS.name;

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getStoredDemoUsers(): Record<string, User> {
  try {
    const raw = localStorage.getItem(DEMO_USERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, User>) : {};
  } catch {
    return {};
  }
}

function saveDemoUser(user: User): void {
  try {
    const users = getStoredDemoUsers();
    users[user.email.toLowerCase()] = user;
    localStorage.setItem(DEMO_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function saveActiveDemoSessionUser(user: User): void {
  try {
    localStorage.setItem(DEMO_SESSION_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

function getActiveDemoSessionUser(): User | null {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function clearDemoSessionUser(): void {
  localStorage.removeItem(DEMO_SESSION_USER_KEY);
}

export function isDemoToken(token?: string | null): boolean {
  return Boolean(token && token.startsWith(DEMO_TOKEN_PREFIX));
}

/**
 * Local mock implementation of AuthApiContract.
 * Used when `VITE_AUTH_MODE=demo` so visitors can explore the entire platform
 * without a live backend server. Makes zero network requests.
 */
export const mockAuthApi: AuthApiContract = {
  login: async (email: string, _password: string): Promise<AuthResult> => {
    void _password;
    await sleep(MOCK_DELAY_MS);

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = getStoredDemoUsers()[normalizedEmail];

    const user: User = existingUser ?? {
      id: buildUserId(normalizedEmail),
      name:
        normalizedEmail === DEMO_CREDENTIALS.email
          ? DEMO_CREDENTIALS.name
          : deriveDisplayName(normalizedEmail),
      email: normalizedEmail,
      createdAt: new Date().toISOString(),
    };

    saveDemoUser(user);
    saveActiveDemoSessionUser(user);

    return {
      accessToken: `${DEMO_TOKEN_PREFIX}${user.id}`,
      user,
    };
  },

  register: async (
    name: string,
    email: string,
    _password: string,
  ): Promise<User> => {
    void _password;
    await sleep(MOCK_DELAY_MS);

    const normalizedEmail = email.trim().toLowerCase();
    const user: User = {
      id: buildUserId(normalizedEmail),
      name: name.trim() || DEMO_CREDENTIALS.name,
      email: normalizedEmail,
      createdAt: new Date().toISOString(),
    };

    saveDemoUser(user);
    saveActiveDemoSessionUser(user);

    return user;
  },

  me: async (): Promise<User> => {
    const storedSession = getActiveDemoSessionUser();
    if (storedSession) {
      return storedSession;
    }

    const fallbackUser: User = {
      id: "demo-user-default",
      name: DEMO_CREDENTIALS.name,
      email: DEMO_CREDENTIALS.email,
      createdAt: new Date().toISOString(),
    };
    saveActiveDemoSessionUser(fallbackUser);
    return fallbackUser;
  },
};
