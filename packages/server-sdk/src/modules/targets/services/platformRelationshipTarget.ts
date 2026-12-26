import { ok } from "@fundusstack/platform-sdk/core";
import type { IRelationshipDeletion, IRelationshipUpdate } from "@fundusstack/platform-sdk";
import type { IRelationshipTarget } from "../../events/interfaces/IRelationshipTarget.ts";
import type { IPlatformRelationshipTargetArgs } from "../interfaces/IPlatformRelationshipTargetArgs.ts";
import type { IWrittenZedToken } from "../interfaces/IWrittenZedToken.ts";
import { platformClientOf } from "./platformClientOf.ts";

/**
 * The relationship target of a product: queued
 * updates go to `POST /authz/relationship-updates` (the message id
 * as `Idempotency-Key`), deletes to `DELETE /authz/relationships`, with the
 * product credential of the message's tenant. The returned ZedToken goes
 * to `onZedToken`, so the product stores it with its resource.
 *
 * @param input - The platform and its credentials, as for any platform target, and the `onZedToken` callback.
 * @returns The target that writes and deletes relationships on the platform.
 */
export function platformRelationshipTarget(
  input: IPlatformRelationshipTargetArgs,
): IRelationshipTarget<IRelationshipUpdate, IRelationshipDeletion> {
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
