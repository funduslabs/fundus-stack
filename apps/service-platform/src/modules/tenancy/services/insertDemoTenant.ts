import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { IInsertDemoTenantArgs } from "../interfaces/IInsertDemoTenantArgs.ts";
import { insertTenant } from "../repositories/insertTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";
import { addDemoOwner } from "./addDemoOwner.ts";
import { demoAttributesOf } from "./demoAttributesOf.ts";

/**
 * Writes a new demo in one transaction: its row with the demo mark and the
 * phase `filling`, its built-in roles and the permissions of services, its
 * products, its invented owner as an active user without any mail, and the
 * relationship `tenant:<id>#filler@service_account:<service>`, which lets the
 * service act in the name of its invented people until the filling ends
 * (`issueFillerToken`). Nothing else ever writes that relationship, so no
 * tenant without the mark can have one. Emits `platform.tenant.created`.
 *
 * @param context - The request.
 * @param input - The transaction, the demo, its owner and products, the service and the steps of the other modules.
 * @returns The demo, `undefined` on a taken slug or address, or the error of a step, which rolls everything back.
 */
export async function insertDemoTenant(
  context: IRequestContext,
  input: IInsertDemoTenantArgs,
): Promise<IResult<ITenant | undefined, IRequestError>> {
  const { transaction, actor, operations } = input;
  const inserted = await insertTenant(transaction, input.tenant);
  if (inserted === undefined) return ok(undefined);
  const tenantId = inserted.id;
  const roles = await operations.access.createBuiltInRoles({ transaction, actor });
  if (!roles.isOk) return roles;
  await operations.registry.queueServiceGrants(transaction);
  await operations.registry.enableNewTenantProducts(transaction, { products: input.products, actor });
  const owner = await addDemoOwner(context, { transaction, owner: input.exampleOwner, actor, operations });
  if (!owner.isOk) return owner;
  await enqueueRelationshipWrite(transaction, {
    updates: [
      {
        operation: "touch",
        relationship: {
          resource: { type: "tenant", id: tenantId },
          relation: "filler",
          subject: { type: "service_account", id: input.filler },
        },
      },
    ],
  });
  const tenant = await updateTenantRow(transaction, {
    tenantId,
    changes: { exampleOwnerId: owner.value },
  });
  if (!tenant.isOk) return tenant;
  const { name, host } = tenant.value;
  await emitEvent(transaction, {
    type: "platform.tenant.created",
    actor,
    data: { tenantId, name, host, ...demoAttributesOf(tenant.value) },
  });
  await reserveQueuedRelationships(transaction);
  return tenant;
}
