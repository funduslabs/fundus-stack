import { readRelationships, type RelationshipUpdate } from "@fundusstack/authz";
import { sql } from "drizzle-orm";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { installationObject } from "../../../constants/installationObject.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { operatorPartition } from "../../../constants/operatorPartition.ts";
import { hasOpenRelationships } from "../../../repositories/hasOpenRelationships.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { operatorSyncLockKey } from "../constants/operatorSyncLockKey.ts";
import { eraseRemovedOperators } from "./eraseRemovedOperators.ts";
import { operatorIdOf } from "./operatorIdOf.ts";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import { awaitQueuedRelationships } from "../../../services/awaitQueuedRelationships.ts";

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
 * SpiceDB is read, never written, directly. Changes of the operators that
 * another replica queued and that are not applied yet are waited for before
 * SpiceDB is read, so a replica never queues them a second time. It returns
 * when the queue is applied (`awaitQueuedRelationships`, which waits as long
 * as the queue gets shorter), so `/health/ready` means that every configured
 * operator holds the permission `operator` and no other does. The id of an
 * operator is derived from its address (`operatorIdOf`), so SpiceDB holds no
 * address.
 */
export async function syncOperators(context: ApplicationContext): Promise<void> {
  const configured = new Set(context.config.operators.map((email) => operatorIdOf(email)));
  for (;;) {
    const outcome = await withTenantTransaction(context, {
      tenantId: operatorPartition,
      work: async (transaction): Promise<"waiting" | "queued" | "done"> => {
        await transaction.database.execute(sql`select pg_advisory_xact_lock(${operatorSyncLockKey})`);
        // SpiceDB does not show them yet, so they would be queued again.
        if (await hasOpenRelationships(transaction)) return "waiting";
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
        if (added.length + removed.length === 0) return "done";
        await reserveQueuedRelationships(transaction);
        return "queued";
      },
    });
    if (outcome === "done") return;
    if (!(await awaitQueuedRelationships(context, operatorPartition)))
      throw new Error("The relationships of the operators are not applied.");
    if (outcome === "queued") return;
  }
}
