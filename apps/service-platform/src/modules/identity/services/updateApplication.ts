import { err, type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationChangesInput } from "../interfaces/ApplicationChangesInput.ts";
import type { UpdateApplicationInput } from "../interfaces/UpdateApplicationInput.ts";
import { toApplicationResource } from "./toApplicationResource.ts";
import { lockApplication } from "../repositories/lockApplication.ts";
import { setApplicationStatus } from "../repositories/setApplicationStatus.ts";
import { applicationsTenantOf } from "./applicationsTenantOf.ts";
import { endAuthorizations } from "./endAuthorizations.ts";

/**
 * Blocks or unblocks an application for the organization. Blocking ends
 * every user's authorisation of it (consents, grants, tokens) in the same
 * transaction and emits `platform.application.blocked`; unblocking emits
 * `platform.application.unblocked` and restores nothing. Needs
 * `platform.manage_applications` (`403`); a missing application is `404`, a
 * stale `If-Match` `412`.
 *
 * @param context - The context of the request.
 * @param input - The application, the document and `If-Match`.
 * @returns The application as stored, or why it was not changed.
 */
export async function updateApplication(
  context: RequestContext,
  input: UpdateApplicationInput,
): Promise<IResult<Application, IRequestError>> {
  const documentId = checkDocumentId({ documentId: input.document.data.id, resourceId: input.applicationId });
  if (!documentId.isOk) return documentId;
  const tenant = await applicationsTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const current = await lockApplication(transaction, input);
      if (current === undefined) return err(notFoundError("The application"));
      const ifMatch = checkIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toApplicationResource(context, current)),
      });
      if (!ifMatch.isOk) return ifMatch;
      const status = input.document.data.attributes.status ?? current.status;
      if (status === current.status) return ok(current);
      return changeStatus(context, transaction, { applicationId: current.id, status });
    },
  });
}

/**
 * Sets the new status of an application, ends its authorisations when it
 * is blocked and emits the event of the change.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the tenant.
 * @param input - The application and its new status.
 * @returns The application as stored.
 */
async function changeStatus(
  context: RequestContext,
  transaction: TenantTransaction,
  input: ApplicationChangesInput,
): Promise<IResult<Application, IRequestError>> {
  const { applicationId } = input;
  const application = await setApplicationStatus(transaction, input);
  if (!application.isOk) return application;
  const actor = principalActorOf(context);
  const blocked = input.status === "blocked";
  if (blocked) await endAuthorizations({ transaction, applicationId, reason: "application_blocked", actor });
  await emitEvent(transaction, {
    type: blocked ? "platform.application.blocked" : "platform.application.unblocked",
    actor,
    data: { applicationId },
  });
  return application;
}
