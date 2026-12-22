/** Remembers where Google sign-in should return to. */
export const AFTER_LOGIN_COOKIE = "hs_after_login";

/** Only known pages, so a crafted link can't send people to another site. */
export function afterLogin(value: unknown): string | null {
  return value === "/delete-account" ? value : null;
}
