import { sendMail } from "../../../services/sendMail.ts";
import type { ISendInvitationMailArgs } from "../../../interfaces/ISendInvitationMailArgs.ts";

/**
 * Sends the invitation mail with the link that accepts it. The token is in
 * the fragment, so it never reaches a server log.
 */
export async function sendInvitationMail(input: ISendInvitationMailArgs): Promise<void> {
  await sendMail({
    to: input.to,
    subject: `You are invited to ${input.organizationName}`,
    text: [
      `You are invited to join ${input.organizationName} on Fundus.`,
      "",
      `Accept the invitation: https://${input.host}/invitations/accept#token=${input.token}`,
      "",
      "If you did not expect this invitation, ignore this mail.",
    ].join("\n"),
  });
}
