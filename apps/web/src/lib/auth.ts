import { UserRoleType } from "../types/catalog";

const TOKEN_KEY = "upc_access_token";

export interface SessionPayload {
  sub: number;
  username: string;
  role: UserRoleType;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

export function parseJwtPayload(token: string): SessionPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(json) as SessionPayload;
  } catch {
    return null;
  }
}

export function formatUtcIsoNow(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}
