import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IMfaSubmission } from "@fundusstack/ui";

/** The status of a sign-in (`/auth/sign-ins`, ADR 0014). */
export type SignInStatus =
  | "code_sent"
  | "mfa_required"
  | "mfa_enrollment_required"
  | "completed"
  | "failed"
  | "expired";

/** A sign-in as the platform answers it; `meta` carries the secrets that are shown once. */
export interface SignInDocument {
  readonly data: {
    readonly id: string;
    readonly attributes: {
      readonly status: SignInStatus;
      readonly email?: string;
      readonly attemptsRemaining?: number;
      readonly resendAvailableAt?: string | null;
      readonly expiresAt?: string;
    };
  };
  readonly meta?: {
    /** The `otpauth://` URI after `enroll-mfa`, the recovery codes after an enrolment's `verify-mfa`. */
    readonly secret?: string | readonly string[];
  };
}

/** The platform's sign-in interaction API, as the sign-in and invitation screens call it. */
export interface SignInApi {
  readonly start: (email: string) => Promise<SignInDocument>;
  readonly read: (id: string) => Promise<SignInDocument>;
  readonly verifyEmailCode: (id: string, code: string) => Promise<SignInDocument>;
  readonly resendCode: (id: string) => Promise<SignInDocument>;
  readonly enrollMfa: (id: string, name: string) => Promise<SignInDocument>;
  readonly verifyMfa: (id: string, submission: IMfaSubmission) => Promise<SignInDocument>;
  readonly acceptInvitation: (token: string, displayName: string) => Promise<SignInDocument>;
  /** Whether the browser has a session (`GET /auth/sessions/current`). */
  readonly hasSession: () => Promise<boolean>;
  /** The address of the session's user (`GET /auth/me`); `undefined` without a session. */
  readonly sessionEmail: () => Promise<string | undefined>;
}

const JSON_API = "application/vnd.api+json";
const SIGN_INS = "/api/platform/v1/auth/sign-ins";

/** The parts of `GET /auth/me` the sign-in reads. */
interface MeDocument {
  readonly data?: { readonly attributes?: { readonly email?: unknown } };
}

/** A request of the sign-in API. */
interface SignInRequest {
  readonly method: "GET" | "POST";
  readonly body?: unknown;
}

/**
 * The sign-in API over the platform's `fetch`. Every `POST` carries a new
 * `Idempotency-Key`, so a request the browser repeats is not counted twice;
 * a user's next attempt is a new key. Errors are the `FundusError`s of
 * `fetch`.
 */
export function createSignInApi(fetch: PlatformFetch): SignInApi {
  const call = (path: string, request: SignInRequest): Promise<SignInDocument> =>
    sendSignInRequest(fetch, path, request);
  const post = (path: string, type: string, attributes: unknown): Promise<SignInDocument> =>
    call(path, { method: "POST", body: { data: { type, attributes } } });
  return {
    start: (email) => post(SIGN_INS, "sign-ins", { email }),
    read: (id) => call(signIn(id), { method: "GET" }),
    verifyEmailCode: (id, code) => post(signIn(id, "verify-email-code"), "sign-in-codes", { code }),
    resendCode: (id) => call(signIn(id, "resend-code"), { method: "POST" }),
    enrollMfa: (id, name) => post(signIn(id, "enroll-mfa"), "mfa-factors", { name }),
    verifyMfa: (id, submission) => post(signIn(id, "verify-mfa"), "mfa-codes", submission),
    acceptInvitation: (token, displayName) =>
      post("/api/platform/v1/auth/invitations/accept", "invitation-acceptances", { token, displayName }),
    sessionEmail: () => sessionEmailOf(fetch),
    hasSession: () => hasSessionAt(fetch),
  };
}

/** Sends a request of the sign-in API and answers its document. */
async function sendSignInRequest(
  fetch: PlatformFetch,
  path: string,
  request: SignInRequest,
): Promise<SignInDocument> {
  const headers: Record<string, string> = { accept: JSON_API };
  if (request.method === "POST") headers["idempotency-key"] = randomKey();
  if (request.body !== undefined) headers["content-type"] = JSON_API;
  const response = await fetch(path, {
    method: request.method,
    headers,
    ...(request.body === undefined ? {} : { body: JSON.stringify(request.body) }),
  });
  const document: SignInDocument = await response.json();
  return document;
}

/** The address of the session's user; `undefined` without a session. */
async function sessionEmailOf(fetch: PlatformFetch): Promise<string | undefined> {
  try {
    const response = await fetch("/api/platform/v1/auth/me", { headers: { accept: JSON_API } });
    const me: MeDocument = await response.json();
    const email = me.data?.attributes?.email;
    return typeof email === "string" ? email : undefined;
  } catch {
    return undefined;
  }
}

/** Whether the browser has a session. */
async function hasSessionAt(fetch: PlatformFetch): Promise<boolean> {
  try {
    await fetch("/api/platform/v1/auth/sessions/current", { headers: { accept: JSON_API } });
    return true;
  } catch {
    return false;
  }
}

/** The path of a sign-in, or of an operation on it. */
function signIn(id: string, operation?: string): string {
  return `${SIGN_INS}/${encodeURIComponent(id)}${operation === undefined ? "" : `/${operation}`}`;
}

/** A random idempotency key; `crypto.getRandomValues` exists on any origin, `randomUUID` only on secure ones. */
function randomKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
