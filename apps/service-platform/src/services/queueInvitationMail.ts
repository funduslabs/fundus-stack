import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IQueueInvitationMailArgs } from "../interfaces/IQueueInvitationMailArgs.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { invitationMailOf } from "./invitationMailOf.ts";

/**
 * In the transaction that wrote or reissued an invitation: queues its mail
 * with the link, which replaces a waiting mail with an older link of it.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The mails of the change, the invitation, its token, and the organization's language, name and host.
 * @returns Nothing, or why the mail could not be encrypted.
 */
export async function queueInvitationMail(
  transaction: ITenantTransaction,
  input: IQueueInvitationMailArgs,
): Promise<IResult<void, IRequestError>> {
  const { invitation } = input;
  return input.mails.add(
    transaction,
    invitationMailOf({
      to: invitation.email,
      language: input.language,
      organizationName: input.organizationName,
      host: input.host,
      token: input.token,
      invitationId: invitation.id,
      expiresAt: invitation.expiresAt,
    }),
  );
}
