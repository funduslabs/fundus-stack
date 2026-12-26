import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { ISetApplicationStatusArgs } from "../interfaces/ISetApplicationStatusArgs.ts";
import type { IUpdateApplicationArgs } from "../interfaces/IUpdateApplicationArgs.ts";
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
  context: IRequestContext,
  input: IUpdateApplicationArgs,
): Promise<IResult<IApplication, IRequestError>> {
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
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ISetApplicationStatusArgs,
): Promise<IResult<IApplication, IRequestError>> {
  const { applicationId } = input;
  const application = await setApplicationStatus(transaction, input);
  if (!application.isOk) return application;
  const actor = principalActorOf(context);
  const isBlocked = input.status === "blocked";
  if (isBlocked)
    await endAuthorizations({ transaction, applicationId, reason: "application_blocked", actor });
  await emitEvent(transaction, {
    type: isBlocked ? "platform.application.blocked" : "platform.application.unblocked",
    actor,
    data: { applicationId },
  });
  return application;
}
