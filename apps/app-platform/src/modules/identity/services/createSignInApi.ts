import type { PlatformFetch } from "@fundusstack/module-sdk";
import { SIGN_INS_PATH } from "../constants/SIGN_INS_PATH.ts";
import type { ISignInApi } from "../interfaces/ISignInApi.ts";
import type { ISignInDocument } from "../interfaces/ISignInDocument.ts";
import { hasSessionAt } from "./hasSessionAt.ts";
import { sendSignInRequest } from "./sendSignInRequest.ts";
import { sessionEmailAt } from "./sessionEmailAt.ts";
import { signInMethodsAt } from "./signInMethodsAt.ts";
import { signInPathOf } from "./signInPathOf.ts";

/**
 * The sign-in API over the platform's `fetch`. Every `POST` carries a new
 * `Idempotency-Key`, so a request the browser repeats is not counted twice;
 * a user's next attempt is a new key. Errors are the `FundusError`s of
 * `fetch`.
 *
 * @param fetch The platform's `fetch` of the screens without the console.
 * @returns The API.
 */
export function createSignInApi(fetch: PlatformFetch): ISignInApi {
  const post = (path: string, type: string, attributes: unknown): Promise<ISignInDocument> =>
    sendSignInRequest(fetch, path, { method: "POST", body: { data: { type, attributes } } });
  return {
    start: (email) => post(SIGN_INS_PATH, "sign-ins", { email }),
    methods: () => signInMethodsAt(fetch),
    startSso: (identityProviderId, returnTo) =>
      post(SIGN_INS_PATH, "sign-ins", { method: "sso", identityProviderId, returnTo }),
    read: (id) => sendSignInRequest(fetch, signInPathOf(id), { method: "GET" }),
    verifyEmailCode: (id, code) => post(signInPathOf(id, "verify-email-code"), "sign-in-codes", { code }),
    resendCode: (id) => sendSignInRequest(fetch, signInPathOf(id, "resend-code"), { method: "POST" }),
    enrollMfa: (id, name) => post(signInPathOf(id, "enroll-mfa"), "mfa-factors", { name }),
    verifyMfa: (id, submission) => post(signInPathOf(id, "verify-mfa"), "mfa-codes", submission),
    acceptInvitation: (token, displayName) =>
      post("/api/platform/v1/auth/invitation-acceptances", "invitation-acceptances", { token, displayName }),
    sessionEmail: () => sessionEmailAt(fetch),
    hasSession: () => hasSessionAt(fetch),
  };
}
