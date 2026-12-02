import type { PlatformFetch } from "@funduslabs/module-sdk";

/** An identity claim an application asks for. */
type IdentityClaim = "openid" | "profile" | "email";

/** A pending authorization as the consent screen reads it (`GET /auth/authorizations/{id}`). */
export interface Authorization {
  readonly id: string;
  readonly status: "pending" | "approved" | "denied";
  readonly clientName: string;
  readonly clientUri: string | null;
  readonly redirectUri: string;
  /** The product slug of `resource`; `null` for sign-in only. */
  readonly product: string | null;
  readonly productName: string | null;
  readonly claims: readonly IdentityClaim[];
}

interface AuthorizationDocument {
  readonly data: { readonly id: string; readonly attributes: Omit<Authorization, "id"> };
  readonly meta?: { readonly redirectUri?: string };
}

const JSON_API = "application/vnd.api+json";

/** Reads a pending authorization of this browser's session. */
export async function readAuthorization(fetch: PlatformFetch, id: string): Promise<Authorization> {
  const response = await fetch(`/api/platform/v1/auth/authorizations/${encodeURIComponent(id)}`, {
    headers: { accept: JSON_API },
  });
  const { data } = (await response.json()) as AuthorizationDocument;
  return { ...data.attributes, id: data.id };
}

/**
 * Approves or denies a pending authorization; answers where the browser
 * goes: the application's `redirect_uri` with the code, or with
 * `error=access_denied`.
 */
export async function decideAuthorization(
  fetch: PlatformFetch,
  id: string,
  approved: boolean,
): Promise<string> {
  const response = await fetch(`/api/platform/v1/auth/authorizations/${encodeURIComponent(id)}/decision`, {
    method: "POST",
    headers: { accept: JSON_API, "content-type": JSON_API },
    body: JSON.stringify({ data: { type: "authorization-decisions", attributes: { approved } } }),
  });
  const document = (await response.json()) as AuthorizationDocument;
  const redirectUri = document.meta?.redirectUri;
  if (redirectUri === undefined || !isNavigable(redirectUri)) {
    throw new Error("The decision has no redirect URI to follow.");
  }
  return redirectUri;
}

/** Schemes the browser must never be sent to, whatever an application registered. */
const SCRIPT_SCHEMES = new Set(["javascript:", "data:", "vbscript:", "blob:", "file:"]);

/**
 * Whether a redirect URI can be followed: an absolute URL that runs no
 * script. Native clients use loopback or private-use schemes (RFC 8252),
 * which the platform checked at registration.
 */
function isNavigable(uri: string): boolean {
  try {
    return !SCRIPT_SCHEMES.has(new URL(uri).protocol);
  } catch {
    return false;
  }
}

/** The host of a URL for display, or the URL itself when it has none (private-use schemes). */
export function hostOf(uri: string): string {
  try {
    const url = new URL(uri);
    return url.host === "" ? `${url.protocol}//` : url.host;
  } catch {
    return uri;
  }
}
