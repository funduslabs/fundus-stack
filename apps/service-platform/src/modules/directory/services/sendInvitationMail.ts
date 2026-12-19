import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { sendMail } from "../../../services/sendMail.ts";
import type { ISendInvitationMailArgs } from "../../../interfaces/ISendInvitationMailArgs.ts";

/**
 * Sends the invitation mail with the link that accepts it. The token is in
 * the fragment, so it never reaches a server log. The link takes the scheme
 * of the public addresses (`publicScheme`), like every issuer.
 *
 * @param input - The recipient, the organization's name and host, and the token for the link.
 */
export async function sendInvitationMail(input: ISendInvitationMailArgs): Promise<void> {
  const { publicScheme } = usePlatformConfig();
  await sendMail({
    to: input.to,
    subject: `You are invited to ${input.organizationName}`,
    text: [
      `You are invited to join ${input.organizationName} on Fundus.`,
      "",
      `Accept the invitation: ${publicScheme}://${input.host}/invitations/accept#token=${input.token}`,
      "",
      "If you did not expect this invitation, ignore this mail.",
    ].join("\n"),
  });
}
