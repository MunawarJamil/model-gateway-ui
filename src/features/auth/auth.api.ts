import api from "@/lib/axios";
import type { User } from "@/types";
import { DEMO_CREDENTIALS, mockAuthApi } from "./auth.mock";

// ─── Auth Mode Switch ─────────────────────────────────────────────────────────
// "demo" = local dummy auth (no backend login/register/me requests).
// "api"  = live backend API (/v1/auth/*).
// Set `VITE_AUTH_MODE=api` in `.env` (or deployment env vars) to switch to the
// real backend at any time without changing application code.
export type AuthMode = "demo" | "api";

export const AUTH_MODE: AuthMode =
  import.meta.env.VITE_AUTH_MODE === "api" ? "api" : "demo";

export const isDemoAuthMode = AUTH_MODE === "demo";

// ─── Raw backend response shapes ──────────────────────────────────────────────
// Login returns the JWT under `token` (not `accessToken`) and a user without
// `createdAt`.
interface LoginApiResponse {
  token: string;
  user: User;
}

// ─── Normalised shape the store/pages consume ─────────────────────────────────
export interface AuthResult {
  accessToken: string;
  user: User;
}

export interface AuthApiContract {
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<User>;
  me: () => Promise<User>;
}

// ─── Live Backend API Implementation (preserved intact for instant switch) ───
export const backendAuthApi: AuthApiContract = {
  // Backend (after envelope unwrap): { token, user } → normalise `token` to
  // `accessToken`.
  login: async (email: string, password: string): Promise<AuthResult> => {
    const { data } = await api.post<LoginApiResponse>("/v1/auth/login", {
      email,
      password,
    });
    return { accessToken: data.token, user: data.user };
  },

  // Backend register returns ONLY the created user (no token), so the caller
  // must log in afterwards to obtain a session.
  register: async (
    name: string,
    email: string,
    password: string,
  ): Promise<User> => {
    const { data } = await api.post<User>("/v1/auth/register", {
      name,
      email,
      password,
    });
    return data;
  },

  me: async (): Promise<User> => {
    const { data } = await api.get<User>("/v1/auth/me");
    return data;
  },
};

// ─── Active Auth API (switches seamlessly between demo and backend API) ──────
export const authApi: AuthApiContract = isDemoAuthMode
  ? mockAuthApi
  : backendAuthApi;

export { DEMO_CREDENTIALS, mockAuthApi };
