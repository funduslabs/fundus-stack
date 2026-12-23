import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * After the commit that wrote or reissued an invitation: sends its kept mail
 * over SMTP. A failure is logged; the invitation can be resent. A queued
 * mail needs nothing more.
 *
 * @param context - The context of the request.
 * @param input - The mails of the change and the invitation.
 */
export async function sendInvitationMails(
  context: IRequestContext,
  input: { readonly mails: IMailBatch; readonly invitationId: string },
): Promise<void> {
  const sent = await input.mails.send();
  if (!sent.isOk)
    context.logger.error("invitation mail failed", { invitationId: input.invitationId, error: sent.error });
}
