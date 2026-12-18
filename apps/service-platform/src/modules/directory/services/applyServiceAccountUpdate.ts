import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { ApplyServiceAccountUpdateInput } from "../interfaces/ApplyServiceAccountUpdateInput.ts";
import type { ServiceAccountChange } from "../interfaces/ServiceAccountChange.ts";
import { toServiceAccountMembershipUpdate } from "./toServiceAccountMembershipUpdate.ts";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { findServiceAccountByName } from "../repositories/findServiceAccountByName.ts";
import { updateServiceAccountRow } from "../repositories/updateServiceAccountRow.ts";
import { emitServiceAccountChangeEvents } from "./emitServiceAccountChangeEvents.ts";
import { expiryOf } from "./expiryOf.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import { serviceAccountChangesOf } from "./serviceAccountChangesOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The steps of a service account change inside its transaction: load,
 * lock and check the account (`service_account#manage`, `If-Match`),
 * refuse a taken name or a passed expiry, store the change, emit its
 * events and queue the membership change of a new status, reserved for the
 * caller (`reserveQueuedRelationships`).
 */
export async function applyServiceAccountUpdate(
  context: RequestContext,
  input: ApplyServiceAccountUpdateInput,
): Promise<ServiceAccountChange> {
  const { transaction } = input;
  const serviceAccount = orThrowHttpError(await loadManageableServiceAccount(context, input));
  if (serviceAccount === undefined) return { kind: "not_found" };
  assertIfMatch({
    ifMatch: input.ifMatch,
    currentEtag: computeEtag(toServiceAccountResource(context, serviceAccount)),
  });
  const { attributes } = input.document.data;
  if (expiryOf(attributes.expiresAt) === "passed") return { kind: "expiry_passed" };
  const changes = serviceAccountChangesOf(serviceAccount, attributes);
  if (changes.name !== undefined && (await findServiceAccountByName(transaction, { name: changes.name }))) {
    return { kind: "name_taken" };
  }
  if (Object.keys(changes).length === 0) return { kind: "done", serviceAccount };
  const updated = await updateServiceAccountRow(transaction, {
    serviceAccountId: serviceAccount.id,
    changes,
  });
  await emitServiceAccountChangeEvents(context, { transaction, serviceAccount: updated, changes });
  if (changes.status !== undefined) {
    await enqueueRelationshipWrite(transaction, { updates: [toServiceAccountMembershipUpdate(updated)] });
    await reserveQueuedRelationships(transaction);
  }
  return { kind: "done", serviceAccount: updated };
}
