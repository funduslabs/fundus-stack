import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IMailOwnerInvitationArgs } from "../interfaces/IMailOwnerInvitationArgs.ts";

/**
 * After the commit that wrote an owner invitation: sends its kept mail over
 * SMTP; a failure is logged, the invitation can be sent again. A queued
 * mail needs nothing more. Never fails.
 *
 * @param context - The logger and span of the work.
 * @param input - The tenant and the mails of the change.
 */
export async function mailOwnerInvitation(
  context: IWorkContext,
  input: IMailOwnerInvitationArgs,
): Promise<void> {
  const sent = await input.mails.send();
  if (!sent.isOk) {
    context.logger.error("owner invitation mail failed", { tenantId: input.tenantId, error: sent.error });
  }
}
