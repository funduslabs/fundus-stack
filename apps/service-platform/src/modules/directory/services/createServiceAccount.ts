import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateServiceAccountInput } from "../interfaces/CreateServiceAccountInput.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountChange } from "../interfaces/ServiceAccountChange.ts";
import { toNewServiceAccountRelationships } from "./toNewServiceAccountRelationships.ts";
import { insertServiceAccount } from "../repositories/insertServiceAccount.ts";
import { expiryOf } from "./expiryOf.ts";
import { isActiveOwner } from "./isActiveOwner.ts";
import { serviceAccountRefusalError } from "./serviceAccountRefusalError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Creates a service account, writes its SpiceDB relationships (tenant,
 * self, membership) and emits `platform.service_account.created`. Needs
 * `platform.manage_service_accounts` (`403`); the owner must be an
 * active user and the expiry in the future (`422`), the name unused
 * (`409` `name_taken`). The account holds no permission until it is given
 * roles or permissions.
 */
export async function createServiceAccount(
  context: RequestContext,
  input: CreateServiceAccountInput,
): Promise<ServiceAccount> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_service_accounts" }));
  const { attributes, relationships } = input.document.data;
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<ServiceAccountChange> => {
      const owner = relationships.owner.data;
      if (!(await isActiveOwner(context, { transaction, owner }))) return { kind: "invalid_owner" };
      const expiresAt = expiryOf(attributes.expiresAt);
      if (expiresAt === "passed") return { kind: "expiry_passed" };
      const serviceAccount = await insertServiceAccount(transaction, {
        id: createUuidV7(),
        name: attributes.name,
        description: attributes.description ?? "",
        status: attributes.status ?? "active",
        ownerId: owner?.id ?? "",
        expiresAt: expiresAt ?? null,
      });
      if (serviceAccount === undefined) return { kind: "name_taken" };
      await enqueueRelationshipWrite(transaction, {
        updates: toNewServiceAccountRelationships(serviceAccount),
      });
      await emitEvent(transaction, {
        type: "platform.service_account.created",
        actor: principalActorOf(context),
        data: { serviceAccountId: serviceAccount.id, ownerId: serviceAccount.ownerId },
      });
      await reserveQueuedRelationships(transaction);
      return { kind: "done", serviceAccount };
    },
  });
  if (change.kind !== "done") throw serviceAccountRefusalError(change);
  await applyQueuedRelationships(context, { tenantId });
  return change.serviceAccount;
}
