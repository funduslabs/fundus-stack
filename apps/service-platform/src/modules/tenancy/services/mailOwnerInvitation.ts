import { attempt } from "@fundusstack/core";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { OwnerInvitationMailInput } from "../interfaces/OwnerInvitationMailInput.ts";

/**
 * Mails the owner invitation; a failure is logged, the invitation can be
 * sent again. Never fails.
 *
 * @param context - The application context.
 * @param input - The tenant, the owner and the token of the invitation.
 */
export async function mailOwnerInvitation(
  context: ApplicationContext,
  input: OwnerInvitationMailInput,
): Promise<void> {
  const sent = await attempt(() =>
    input.directory.sendInvitationMail(context, {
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
