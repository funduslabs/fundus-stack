import { readRelationships, type RelationshipUpdate } from "@fundusstack/authz";
import { sql } from "drizzle-orm";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { installationObject } from "../../../shared/authorization/installationObject.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { operatorPartition } from "../../../shared/operatorPartition.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { enqueueRelationshipDelete } from "../../../shared/outbox/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { operatorSyncLockKey } from "../operatorSyncLockKey.ts";
import { eraseRemovedOperators } from "./eraseRemovedOperators.ts";
import { operatorIdOf } from "./operatorIdOf.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Brings SpiceDB and the identity data in line with `platform.operators`
 * at the start of a replica (policy 09 § 9.8 (6), architecture note
 * Authentication, Operators 1 and 3). Under an advisory lock, so replicas
 * that start together do it one after the other, it queues in the outbox
 * of the operator partition:
 *
 * - the relationship `installation:installation#member@operator:<id>` of
 *   every configured operator that SpiceDB does not have yet, and the
 *   deletion of those of every operator that is no longer configured;
 * - for every operator that is no longer configured and still has identity
 *   data: the end of its sessions and the deletion of its authenticator
 *   apps and recovery codes (`eraseRemovedOperators`).
 *
 * SpiceDB is read, never written, directly. It returns when the queue is
 * applied, so `/health/ready` means that every configured operator holds
 * the permission `operator` and no other does. The id of an operator is
 * derived from its address (`operatorIdOf`), so SpiceDB holds no address.
 */
export async function syncOperators(context: ApplicationContext): Promise<void> {
  const configured = new Set(context.config.operators.map((email) => operatorIdOf(email)));
  const queued = await withTenantTransaction(context, {
    tenantId: operatorPartition,
    work: async (transaction) => {
      await transaction.database.execute(sql`select pg_advisory_xact_lock(${operatorSyncLockKey})`);
      const stored = unwrapSpiceDb(
        await readRelationships(context, {
          filter: {
            resourceType: installationObject.type,
            resourceId: installationObject.id,
            relation: "member",
          },
          consistency: { kind: "full" },
        }),
      );
      const held = new Set(stored.map((relationship) => relationship.subject.id));
      const added = [...configured].filter((id) => !held.has(id));
      const removed = [...held].filter((id) => !configured.has(id));
      const updates = added.map((id): RelationshipUpdate => ({
        operation: "touch",
        relationship: {
          resource: installationObject,
          relation: "member",
          subject: { type: "operator", id },
        },
      }));
      await enqueueRelationshipWrite(transaction, { updates });
      for (const id of removed) {
        await enqueueRelationshipDelete(transaction, {
          filter: {
            resourceType: installationObject.type,
            resourceId: installationObject.id,
            relation: "member",
            subject: { type: "operator", id },
          },
        });
      }
      await eraseRemovedOperators({ transaction, retainedIds: configured });
      const changed = added.length + removed.length > 0;
      if (changed) await reserveQueuedRelationships(transaction);
      return changed;
    },
  });
  if (!queued) return;
  const { applied } = await applyQueuedRelationships(context, { tenantId: operatorPartition });
  if (!applied) throw new Error("The relationships of the operators are not applied.");
}
