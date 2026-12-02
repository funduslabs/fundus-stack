import type { PlatformFetch } from "@funduslabs/module-sdk";
import type { MfaSubmission } from "@funduslabs/ui";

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
    /** The `otpauth://` URI after `enroll-mfa`. */
    readonly secret?: string;
    /** After an enrolment's `verify-mfa`. */
    readonly recoveryCodes?: readonly string[];
  };
}

/** The platform's sign-in interaction API, as the sign-in and invitation screens call it. */
export interface SignInApi {
  readonly start: (email: string) => Promise<SignInDocument>;
  readonly read: (id: string) => Promise<SignInDocument>;
  readonly verifyEmailCode: (id: string, code: string) => Promise<SignInDocument>;
  readonly resendCode: (id: string) => Promise<SignInDocument>;
  readonly enrollMfa: (id: string, name: string) => Promise<SignInDocument>;
  readonly verifyMfa: (id: string, submission: MfaSubmission) => Promise<SignInDocument>;
  readonly acceptInvitation: (token: string, displayName: string) => Promise<SignInDocument>;
  /** Whether the browser has a session (`GET /auth/sessions/current`). */
  readonly hasSession: () => Promise<boolean>;
  /** The address of the session's user (`GET /auth/me`); `undefined` without a session. */
  readonly sessionEmail: () => Promise<string | undefined>;
}

const JSON_API = "application/vnd.api+json";
const SIGN_INS = "/api/platform/v1/auth/sign-ins";

/**
 * The sign-in API over the platform's `fetch`. Every `POST` carries a new
 * `Idempotency-Key`, so a request the browser repeats is not counted twice;
 * a user's next attempt is a new key. Errors are the `FundusError`s of
 * `fetch`.
 */
export function createSignInApi(fetch: PlatformFetch): SignInApi {
  const call = async (path: string, init: { method: "GET" | "POST"; body?: unknown; json?: boolean }) => {
    const headers: Record<string, string> = { accept: JSON_API };
    if (init.method === "POST") headers["idempotency-key"] = randomKey();
    if (init.body !== undefined) headers["content-type"] = init.json === true ? "application/json" : JSON_API;
    const response = await fetch(path, {
      method: init.method,
      headers,
      ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
    });
    return (await response.json()) as SignInDocument;
  };
  return {
    start: (email) =>
      call(SIGN_INS, { method: "POST", body: { data: { type: "sign-ins", attributes: { email } } } }),
    read: (id) => call(signIn(id), { method: "GET" }),
    verifyEmailCode: (id, code) =>
      call(signIn(id, "verify-email-code"), {
        method: "POST",
        body: { data: { type: "sign-in-codes", attributes: { code } } },
      }),
    resendCode: (id) => call(signIn(id, "resend-code"), { method: "POST" }),
    enrollMfa: (id, name) =>
      call(signIn(id, "enroll-mfa"), {
        method: "POST",
        body: { data: { type: "mfa-factors", attributes: { name } } },
      }),
    verifyMfa: (id, submission) =>
      call(signIn(id, "verify-mfa"), {
        method: "POST",
        body: { data: { type: "mfa-codes", attributes: submission } },
      }),
    acceptInvitation: (token, displayName) =>
      call("/api/platform/v1/auth/invitations/accept", {
        method: "POST",
        body: { token, displayName },
        json: true,
      }),
    sessionEmail: async () => {
      try {
        const response = await fetch("/api/platform/v1/auth/me", { headers: { accept: JSON_API } });
        const me = (await response.json()) as { data?: { attributes?: { email?: unknown } } };
        const email = me.data?.attributes?.email;
        return typeof email === "string" ? email : undefined;
      } catch {
        return undefined;
      }
    },
    hasSession: async () => {
      try {
        await fetch("/api/platform/v1/auth/sessions/current", { headers: { accept: JSON_API } });
        return true;
      } catch {
        return false;
      }
    },
  };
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
