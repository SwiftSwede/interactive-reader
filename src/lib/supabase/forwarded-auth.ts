/** Headers the proxy sets after it has already checked the session. Pages read these and do not call Auth again. */

export const AUTH_USER_ID_HEADER = "x-auth-user-id";
export const AUTH_USER_EMAIL_HEADER = "x-auth-user-email";
export const AUTH_DISPLAY_NAME_HEADER = "x-auth-display-name";

const USER_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type VerifiedSessionUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

type HeaderBag = {
  get(name: string): string | null;
  set(name: string, value: string): void;
  delete(name: string): void;
};

export function applyVerifiedUserHeaders(
  headers: HeaderBag,
  user: VerifiedSessionUser | null
): void {
  if (!user || !USER_ID.test(user.id)) {
    headers.delete(AUTH_USER_ID_HEADER);
    headers.delete(AUTH_USER_EMAIL_HEADER);
    headers.delete(AUTH_DISPLAY_NAME_HEADER);
    return;
  }
  headers.set(AUTH_USER_ID_HEADER, user.id);
  headers.set(AUTH_USER_EMAIL_HEADER, user.email?.trim() ?? "");
  const raw = user.user_metadata?.display_name;
  const name = typeof raw === "string" ? raw.trim().slice(0, 80) : "";
  headers.set(AUTH_DISPLAY_NAME_HEADER, name);
}

export type ForwardedBrowsingUser = {
  id: string;
  email: string | null;
  displayName: string | null;
};

export function readForwardedBrowsingUser(
  headers: { get(name: string): string | null }
): ForwardedBrowsingUser | null {
  const id = headers.get(AUTH_USER_ID_HEADER)?.trim() ?? "";
  if (!USER_ID.test(id)) return null;
  const email = headers.get(AUTH_USER_EMAIL_HEADER)?.trim() ?? "";
  const displayName = headers.get(AUTH_DISPLAY_NAME_HEADER)?.trim() ?? "";
  return {
    id,
    email: email.includes("@") ? email : null,
    displayName: displayName || null,
  };
}
