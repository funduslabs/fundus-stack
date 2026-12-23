import { deleteMail } from "@fundusstack/testing";
import { waitForCodeMail } from "../mail/waitForCodeMail.ts";
import { callAsClient } from "../http/callAsClient.ts";
import type { AuthenticatorApp } from "../interfaces/AuthenticatorApp.ts";
import type { SignInFlowInput } from "../interfaces/SignInFlowInput.ts";
import type { SignInState } from "../interfaces/SignInState.ts";
import { finishMfaStep } from "./finishMfaStep.ts";

/**
 * Signs in through the API like the login screen: starts a sign-in, reads
 * the code from Mailpit (and deletes the mail), verifies it, and enrols or
 * uses an authenticator app when asked. The client ends up with the
 * session cookie. Returns the authenticator app, if any.
 */
export async function signInThroughApi(input: SignInFlowInput): Promise<AuthenticatorApp | undefined> {
  const call = { environment: input.environment, client: input.client, host: input.host };
  const started = (await callAsClient({
    ...call,
    method: "POST",
    path: "/api/platform/v1/auth/sign-ins",
    body: {
      data: { type: "sign-ins", attributes: { email: input.email, principalType: input.principalType } },
    },
    expectedStatus: 201,
  })) as SignInState;
  const { mailpit } = input.environment;
  const mail = await waitForCodeMail(mailpit, input.email);
  await deleteMail(mailpit, mail.id);
  const code = /^(\d{6})$/mu.exec(mail.text)?.[1];
  if (code === undefined) throw new Error(`The sign-in mail has no code:\n${mail.text}`);
  const verified = (await callAsClient({
    ...call,
    method: "POST",
    path: `/api/platform/v1/auth/sign-ins/${started.data.id}/verify-email-code`,
    body: { data: { type: "sign-in-codes", attributes: { code } } },
    expectedStatus: 200,
  })) as SignInState;
  return finishMfaStep({
    ...call,
    signIn: verified,
    ...(input.authenticator ? { authenticator: input.authenticator } : {}),
  });
}
