import { computeEtag } from "@fundusstack/server";
import { assertDocumentId, assertIfMatch } from "../../../http/serverReaders.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { permissionMissingError } from "../../../shared/authorization/permissionMissingError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationUpdate } from "../interfaces/ApplicationUpdate.ts";
import type { UpdateApplicationInput } from "../interfaces/UpdateApplicationInput.ts";
import { toApplicationResource } from "../mappers/toApplicationResource.ts";
import { lockApplication } from "../repositories/lockApplication.ts";
import { setApplicationStatus } from "../repositories/setApplicationStatus.ts";
import { canManageApplications } from "./canManageApplications.ts";
import { endAuthorizations } from "./endAuthorizations.ts";

/**
 * Blocks or unblocks an application for the organization. Blocking ends
 * every user's authorisation of it (consents, grants, tokens) in the same
 * transaction and emits `platform.application.blocked`; unblocking emits
 * `platform.application.unblocked` and restores nothing. Needs
 * `platform.manage_applications` (`403`); a missing application is `404`, a
 * stale `If-Match` `412`.
 */
export async function updateApplication(
  context: RequestContext,
  input: UpdateApplicationInput,
): Promise<Application> {
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.applicationId });
  if (!(await canManageApplications(context))) throw permissionMissingError();
  const update = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction): Promise<ApplicationUpdate> => {
      const current = await lockApplication(transaction, input);
      if (current === undefined) return { kind: "not_found" };
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toApplicationResource(context, current)),
      });
      const status = input.document.data.attributes.status ?? current.status;
      if (status === current.status) return { kind: "done", application: current };
      const application = await setApplicationStatus(transaction, { applicationId: current.id, status });
      const actor = principalActorOf(context);
      if (status === "blocked") {
        await endAuthorizations({
          transaction,
          applicationId: current.id,
          reason: "application_blocked",
          actor,
        });
      }
      await emitEvent(transaction, {
        type: status === "blocked" ? "platform.application.blocked" : "platform.application.unblocked",
        actor,
        data: { applicationId: current.id },
      });
      return { kind: "done", application };
    },
  });
  if (update.kind === "not_found") throw notFoundError("The application");
  return update.application;
}
