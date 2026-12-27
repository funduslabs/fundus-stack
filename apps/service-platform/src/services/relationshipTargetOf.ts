import {
  deleteRelationships,
  type IRelationshipFilter,
  type IRelationshipUpdate,
  writeRelationships,
} from "@fundusstack/server-sdk/spicedb";
import { err, ok } from "@fundusstack/platform-sdk/core";
import type { IRelationshipTarget } from "@fundusstack/server-sdk/events";
import { readAuthzGeneration } from "../repositories/readAuthzGeneration.ts";
import { storeZedToken } from "../repositories/storeZedToken.ts";
import { isMembershipChange } from "./isMembershipChange.ts";
import { objectReferenceOf } from "./objectReferenceOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * The target of the platform's queued relationship changes: SpiceDB
 * directly. The ZedToken of each change is stored (`storeZedToken`) with
 * the generation of the tenant read right before it; a tenant's changes
 * are applied one after the other, so a token stored with the current
 * generation includes every membership change of the tenant.
 *
 * @returns The target of the outbox dispatcher.
 */
export function relationshipTargetOf(): IRelationshipTarget<IRelationshipUpdate, IRelationshipFilter> {
  return {
    write: async ({ tenantId, updates, resource }) => {
      const generation = await readAuthzGeneration(tenantId);
      const written = await writeRelationships(useSpiceDb(), { updates });
      if (!written.isOk) return err(spiceDbFailure(written.error));
      await storeZedToken({
        tenantId,
        generation,
        zedToken: written.value,
        isMembershipChange: isMembershipChange(updates),
        ...(resource === undefined ? {} : { resource: objectReferenceOf(resource) }),
      });
      return ok(undefined);
    },
    delete: async ({ tenantId, filter }) => {
      const generation = await readAuthzGeneration(tenantId);
      const deleted = await deleteRelationships(useSpiceDb(), { filter });
      if (!deleted.isOk) return err(spiceDbFailure(deleted.error));
      await storeZedToken({ tenantId, generation, zedToken: deleted.value, isMembershipChange: true });
      return ok(undefined);
    },
  };
}
