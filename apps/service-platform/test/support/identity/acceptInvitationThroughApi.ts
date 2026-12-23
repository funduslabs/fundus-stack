import { waitForMailboxMail } from "../mail/waitForMailboxMail.ts";
import { callAsClient } from "../http/callAsClient.ts";
import type { AcceptInvitationFlowInput } from "../interfaces/AcceptInvitationFlowInput.ts";
import type { AuthenticatorApp } from "../interfaces/AuthenticatorApp.ts";
import type { SignInState } from "../interfaces/SignInState.ts";
import { finishMfaStep } from "./finishMfaStep.ts";

/**
 * Accepts an invitation like the invitation page: reads the token from the
 * link of the invitation mail (unless it is known), posts it, and enrols an
 * authenticator app when the tenant requires MFA. The client ends up with
 * the session cookie.
 */
export async function acceptInvitationThroughApi(
  input: AcceptInvitationFlowInput,
): Promise<AuthenticatorApp | undefined> {
  const { environment, client, tenant } = input;
  const token = input.token ?? (await readInvitationToken(input));
  const signIn = (await callAsClient({
    environment,
    client,
    method: "POST",
    host: tenant.host,
    path: "/api/platform/v1/auth/invitation-acceptances",
    body: {
      data: { type: "invitation-acceptances", attributes: { token, displayName: input.displayName } },
    },
    expectedStatus: 201,
  })) as SignInState;
  return finishMfaStep({ environment, client, host: tenant.host, signIn });
}

/** Reads the token from the link of the invitation mail. */
async function readInvitationToken(input: AcceptInvitationFlowInput): Promise<string> {
  const mail = await waitForMailboxMail({
    receiver: input.environment.webhookReceiver,
    to: input.email,
    subjects: [`You are invited to ${input.tenant.alias}`],
  });
  const token = /token=([\w-]+)/u.exec(mail.text)?.[1];
  if (token === undefined) throw new Error(`The invitation mail has no token:\n${mail.text}`);
  return token;
}
