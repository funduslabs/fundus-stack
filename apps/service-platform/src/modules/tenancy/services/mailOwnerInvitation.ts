import { attempt } from "@fundusstack/core";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IMailOwnerInvitationArgs } from "../interfaces/IMailOwnerInvitationArgs.ts";

/**
 * Mails the owner invitation; a failure is logged, the invitation can be
 * sent again. Never fails.
 *
 * @param context - The logger and span of the work.
 * @param input - The tenant, the owner and the token of the invitation.
 */
export async function mailOwnerInvitation(
  context: IWorkContext,
  input: IMailOwnerInvitationArgs,
): Promise<void> {
  const sent = await attempt(() =>
    input.directory.sendInvitationMail({
      to: input.ownerEmail,
      organizationName: input.tenant.name,
      host: input.tenant.host,
      token: input.invitationToken,
    }),
  );
  if (!sent.isOk) {
    context.logger.error("owner invitation mail failed", { tenantId: input.tenant.id, error: sent.error });
  }
}
