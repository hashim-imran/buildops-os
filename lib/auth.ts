import type { RoleMode } from "./sitepulse-store";

export type AuthUser = {
  id: string;
  username: string;
  name: string;
  role: RoleMode;
  companyName?: string;
};

export type SignInResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string; status: number };

export async function signInWithServer(
  username: string,
  password: string,
): Promise<SignInResult> {
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      user?: AuthUser;
      message?: string;
    };
    if (!res.ok || !data.user) {
      return {
        ok: false,
        status: res.status,
        error: data.message || "Invalid username or password.",
      };
    }
    return { ok: true, user: data.user };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Request timed out or server unreachable. Please try again.",
    };
  }
}

export async function fetchAuthSession(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as { user?: AuthUser };
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function signOutFromServer(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // ignore network errors on sign out
  }
}
