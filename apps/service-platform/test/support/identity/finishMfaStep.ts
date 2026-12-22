import { callAsClient } from "../http/callAsClient.ts";
import type { AuthenticatorApp } from "../interfaces/AuthenticatorApp.ts";
import type { HostPathCall } from "../interfaces/HostPathCall.ts";
import type { MfaStepInput } from "../interfaces/MfaStepInput.ts";
import type { SignInState } from "../interfaces/SignInState.ts";
import { nextAuthenticatorCode } from "../totp/nextAuthenticatorCode.ts";
import { secretOfOtpauthUri } from "../totp/secretOfOtpauthUri.ts";

/**
 * Finishes a sign-in after the address is proven: enrols an authenticator
 * app when the sign-in asks for it, then verifies a code. Returns the app,
 * or `undefined` when no second factor was needed.
 */
export async function finishMfaStep(input: MfaStepInput): Promise<AuthenticatorApp | undefined> {
  const status = input.signIn.data.attributes.status;
  if (status === "completed") return undefined;
  const base = `/api/platform/v1/auth/sign-ins/${input.signIn.data.id}`;
  const call = { environment: input.environment, client: input.client, host: input.host };
  const authenticator =
    status === "mfa_enrollment_required"
      ? await enrol({ ...call, path: `${base}/enroll-mfa` })
      : input.authenticator;
  if (authenticator === undefined)
    throw new Error(`The sign-in is ${status}, but no authenticator app is known.`);
  const verified = (await callAsClient({
    ...call,
    method: "POST",
    path: `${base}/verify-mfa`,
    body: { data: { type: "mfa-codes", attributes: { code: await nextAuthenticatorCode(authenticator) } } },
    expectedStatus: 200,
  })) as SignInState;
  const recoveryCodes = verified.meta?.credential;
  if (Array.isArray(recoveryCodes)) authenticator.recoveryCodes.push(...recoveryCodes);
  return authenticator;
}

/** Enrols an authenticator app and returns it with its secret. */
async function enrol(call: HostPathCall): Promise<AuthenticatorApp> {
  const enrolled = (await callAsClient({
    ...call,
    method: "POST",
    body: { data: { type: "mfa-factors", attributes: { name: "Test authenticator" } } },
    expectedStatus: 200,
  })) as SignInState;
  const uri = enrolled.meta?.credential;
  if (typeof uri !== "string") throw new Error("enroll-mfa returned no secret.");
  return { secret: secretOfOtpauthUri(uri), lastCounter: -1, recoveryCodes: [] };
}
