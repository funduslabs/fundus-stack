import { toHttpError } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { UpdateUserInput } from "../interfaces/UpdateUserInput.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserUpdate } from "../interfaces/UserUpdate.ts";
import { applyUserUpdate } from "./applyUserUpdate.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes a user, deactivates or reactivates it (`platform.user.updated`,
 * `platform.user.deactivated`, `platform.user.reactivated`). Deactivation ends the user's
 * tenant membership at once and its sessions through the outbox; the last
 * active owner cannot be deactivated (`409` `last_owner`). Refusals are
 * thrown after the transaction.
 */
export async function updateUser(context: RequestContext, input: UpdateUserInput): Promise<User> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.userId });
  const update = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => applyUserUpdate(context, { ...input, transaction }),
  });
  if (update.kind !== "updated") throw refusalOf(update);
  if (update.statusChanged) await applyQueuedRelationships(context, { tenantId });
  return update.user;
}

/** The error of a refused change. */
function refusalOf(update: Exclude<UserUpdate, { kind: "updated" }>): Error {
  if (update.kind === "not_found") return toHttpError(notFoundError("The user"));
  if (update.kind === "last_owner") {
    return new FundusError("last_owner", "The organization must keep an active owner.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/status" } },
    });
  }
  if (update.kind === "external_id_taken") {
    return new FundusError("external_id_taken", "Another user of the organization has this externalId.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/externalId" } },
    });
  }
  return new FundusError("managed_externally", `${update.field} is maintained by the user's connector.`, {
    status: 409,
    details: { source: { pointer: `/data/attributes/${update.field}` } },
  });
}
