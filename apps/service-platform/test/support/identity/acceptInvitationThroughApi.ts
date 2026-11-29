import { callAsClient } from "../http/callAsClient.ts";
import type { AcceptInvitationFlowInput } from "../interfaces/AcceptInvitationFlowInput.ts";
import type { AuthenticatorApp } from "../interfaces/AuthenticatorApp.ts";
import type { SignInState } from "../interfaces/SignInState.ts";
import { waitForMail } from "../mailpit/waitForMail.ts";
import { finishMfaStep } from "./finishMfaStep.ts";

/**
 * Accepts the invitation mailed to an address like the invitation page:
 * reads the token from the link, posts it, and enrols an authenticator app
 * when the tenant requires MFA. The client ends up with the session cookie.
 */
export async function acceptInvitationThroughApi(
  input: AcceptInvitationFlowInput,
): Promise<AuthenticatorApp | undefined> {
  const { environment, client, tenant } = input;
  const mail = await waitForMail({
    mailpit: environment.mailpit,
    to: input.email,
    subject: `You are invited to ${tenant.alias}`,
  });
  const token = /token=([\w-]+)/u.exec(mail.text)?.[1];
  if (token === undefined) throw new Error(`The invitation mail has no token:\n${mail.text}`);
  const signIn = (await callAsClient({
    environment,
    client,
    method: "POST",
    host: tenant.host,
    path: "/api/platform/v1/auth/invitations/accept",
    body: { token, displayName: input.displayName },
    contentType: "application/json",
    expectedStatus: 201,
  })) as SignInState;
  return finishMfaStep({ environment, client, host: tenant.host, signIn });
}
