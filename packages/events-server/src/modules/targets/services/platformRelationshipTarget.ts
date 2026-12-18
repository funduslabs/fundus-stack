import { ok } from "@fundusstack/core";
import type { DeleteRelationshipsInput, RelationshipUpdate } from "@fundusstack/platform-sdk";
import type { IRelationshipTarget } from "../../../interfaces/IRelationshipTarget.ts";
import type { IPlatformRelationshipTargetArgs } from "../interfaces/IPlatformRelationshipTargetArgs.ts";
import type { IWrittenZedToken } from "../interfaces/IWrittenZedToken.ts";
import { platformClientOf } from "./platformClientOf.ts";

/**
 * The relationship target of a product (ADR G-0011 §7.4.10): queued
 * updates go to `POST /authz/relationship-updates` (the message id
 * as `Idempotency-Key`), deletes to `DELETE /authz/relationships`, with the
 * product credential of the message's tenant. The returned ZedToken goes
 * to `onZedToken`, so the product stores it with its resource (§7.4.9).
 */
export function platformRelationshipTarget(
  input: IPlatformRelationshipTargetArgs,
): IRelationshipTarget<RelationshipUpdate, DeleteRelationshipsInput> {
  return {
    write: async (delivery) => {
      const written = await platformClientOf(input, delivery.tenantId).authz.updateRelationships({
        updates: delivery.updates,
        idempotencyKey: delivery.messageId,
      });
      if (!written.isOk) return written;
      await input.onZedToken?.({ ...zedTokenContextOf(delivery), zedToken: written.value.zedToken });
      return ok(undefined);
    },
    delete: async (delivery) => {
      const deleted = await platformClientOf(input, delivery.tenantId).authz.deleteRelationships(
        delivery.filter,
      );
      if (!deleted.isOk) return deleted;
      await input.onZedToken?.({ ...zedTokenContextOf(delivery), zedToken: deleted.value.zedToken });
      return ok(undefined);
    },
  };
}

/** Tenant, message and resource of a delivery. */
function zedTokenContextOf(delivery: Omit<IWrittenZedToken, "zedToken">): Omit<IWrittenZedToken, "zedToken"> {
  return {
    tenantId: delivery.tenantId,
    messageId: delivery.messageId,
    ...(delivery.resource === undefined ? {} : { resource: delivery.resource }),
  };
}
