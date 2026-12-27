import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IApplyServiceAccountUpdateArgs } from "../interfaces/IApplyServiceAccountUpdateArgs.ts";
import { toServiceAccountMembershipUpdate } from "./toServiceAccountMembershipUpdate.ts";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { findServiceAccountByName } from "../repositories/findServiceAccountByName.ts";
import { updateServiceAccountRow } from "../repositories/updateServiceAccountRow.ts";
import { emitServiceAccountChangeEvents } from "./emitServiceAccountChangeEvents.ts";
import { expiryOf } from "./expiryOf.ts";
import { expiryPassedError } from "./expiryPassedError.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import { serviceAccountChangesOf } from "./serviceAccountChangesOf.ts";
import { serviceAccountNameTakenError } from "./serviceAccountNameTakenError.ts";

/**
 * The steps of a service account change inside its transaction: load,
 * lock and check the account (`service_account#manage`, `404`, `If-Match`),
 * refuse a taken name or a passed expiry, store the change, emit its
 * events and queue the membership change of a new status, reserved for the
 * caller (`reserveQueuedRelationships`).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the service account, the document and `If-Match`.
 * @returns The service account as stored, or why the change is refused.
 */
export async function applyServiceAccountUpdate(
  context: IRequestContext,
  input: IApplyServiceAccountUpdateArgs,
): Promise<IResult<IServiceAccount, IRequestError>> {
  const { transaction } = input;
  const loaded = await loadManageableServiceAccount(context, input);
  if (!loaded.isOk) return loaded;
  const serviceAccount = loaded.value;
  if (serviceAccount === undefined) return err(notFoundError("The service account"));
  const currentEtag = computeEtag(toServiceAccountResource(context, serviceAccount));
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  if (!fresh.isOk) return fresh;
  const { attributes } = input.document.data;
  if (expiryOf(attributes.expiresAt) === "passed") return err(expiryPassedError());
  const changes = serviceAccountChangesOf(serviceAccount, attributes);
  if (changes.name !== undefined && (await findServiceAccountByName(transaction, { name: changes.name }))) {
    return err(serviceAccountNameTakenError());
  }
  if (Object.keys(changes).length === 0) return ok(serviceAccount);
  const updated = await updateServiceAccountRow(transaction, {
    serviceAccountId: serviceAccount.id,
    changes,
  });
  if (!updated.isOk) return updated;
  await emitServiceAccountChangeEvents(context, { transaction, serviceAccount: updated.value, changes });
  if (changes.status !== undefined) {
    await enqueueRelationshipWrite(transaction, {
      resource: { type: "service_account", id: updated.value.id },
      updates: [toServiceAccountMembershipUpdate(updated.value)],
    });
    await reserveQueuedRelationships(transaction);
  }
  return ok(updated.value);
}
