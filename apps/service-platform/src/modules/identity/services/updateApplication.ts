import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationUpdate } from "../interfaces/ApplicationUpdate.ts";
import type { UpdateApplicationInput } from "../interfaces/UpdateApplicationInput.ts";
import { toApplicationResource } from "./toApplicationResource.ts";
import { lockApplication } from "../repositories/lockApplication.ts";
import { setApplicationStatus } from "../repositories/setApplicationStatus.ts";
import { canManageApplications } from "./canManageApplications.ts";
import { endAuthorizations } from "./endAuthorizations.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
  if (!(await canManageApplications(context))) throw toHttpError(permissionMissingError());
  const update = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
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
  if (update.kind === "not_found") throw toHttpError(notFoundError("The application"));
  return update.application;
}
