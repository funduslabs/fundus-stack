import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { sendInvitationMail } from "../../directory/index.ts";
import type { OwnerInvitationMailInput } from "../interfaces/OwnerInvitationMailInput.ts";

/** Mails the owner invitation; a failure is logged, the invitation can be sent again. */
export async function mailOwnerInvitation(
  context: ApplicationContext,
  input: OwnerInvitationMailInput,
): Promise<void> {
  await sendInvitationMail(context, {
    to: input.ownerEmail,
    organizationName: input.tenant.name,
    host: input.tenant.host,
    token: input.invitationToken,
  }).catch((error: unknown) => {
    context.logger.error("owner invitation mail failed", { tenantId: input.tenant.id, error });
  });
}
