import type { IInvitationMailArgs } from "../interfaces/IInvitationMailArgs.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The invitation mail with the link that accepts it: about the invitation,
 * so a mail with a newer link replaces it, and expiring with the
 * invitation. The token is in the fragment, so it never reaches a server
 * log. The link takes the scheme of the public addresses (`publicScheme`),
 * like every issuer.
 *
 * @param input - The recipient, the organization's name and host, the token, the invitation and its expiry.
 * @returns The mail to queue.
 */
export function invitationMailOf(input: IInvitationMailArgs): INewMail {
  const { publicScheme } = usePlatformConfig();
  return {
    kind: "invitation",
    to: input.to,
    topic: input.invitationId,
    subject: `You are invited to ${input.organizationName}`,
    text: [
      `You are invited to join ${input.organizationName} on Fundus.`,
      "",
      `Accept the invitation: ${publicScheme}://${input.host}/invitations/accept#token=${input.token}`,
      "",
      "If you did not expect this invitation, ignore this mail.",
    ].join("\n"),
    expiresAt: input.expiresAt,
  };
}
