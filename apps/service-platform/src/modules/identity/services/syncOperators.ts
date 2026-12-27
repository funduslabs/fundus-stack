import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { sql } from "drizzle-orm";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { OPERATOR_PARTITION } from "../../../constants/OPERATOR_PARTITION.ts";
import { hasOpenRelationships } from "../../../repositories/hasOpenRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { OPERATOR_SYNC_LOCK_KEY } from "../constants/OPERATOR_SYNC_LOCK_KEY.ts";
import { eraseRemovedOperators } from "./eraseRemovedOperators.ts";
import { queueInstallationRelation } from "./queueInstallationRelation.ts";
import { operatorIdOf } from "../../../services/operatorIdOf.ts";
import { awaitQueuedRelationships } from "../../../services/awaitQueuedRelationships.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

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
 * - in the same way the relationship
 *   `installation:installation#demo_manager@service_account:<slug>` of the
 *   service `platform.demos.service` names, and of no other;
 * - for every operator that is no longer configured and still has identity
 *   data: the end of its sessions and the deletion of its authenticator
 *   apps and recovery codes (`eraseRemovedOperators`).
 *
 * SpiceDB is read, never written, directly. Changes of the operators that
 * another replica queued and that are not applied yet are waited for before
 * SpiceDB is read, so a replica never queues them a second time. It returns
 * when the queue is applied (`awaitQueuedRelationships`, which waits as long
 * as the queue gets shorter), so `GET /api/platform/v1/health/ready` means that every configured
 * operator holds the permission `operator` and no other does. The id of an
 * operator is derived from its address (`operatorIdOf`), so SpiceDB holds no
 * address.
 *
 * @param context - The context of the application.
 * @returns Nothing, or why the operators are not in line yet.
 */
export async function syncOperators(context: IWorkContext): Promise<IResult<void, IRequestError>> {
  const configured = new Set(usePlatformConfig().operators.map((email) => operatorIdOf(email)));
  for (;;) {
    const outcome = await runTenantTransaction(context, {
      tenantId: OPERATOR_PARTITION,
      work: (transaction) => queueOperatorChanges(transaction, configured),
    });
    if (!outcome.isOk) return outcome;
    if (outcome.value === "done") return ok(undefined);
    if (!(await awaitQueuedRelationships(context, OPERATOR_PARTITION)))
      return err(internalError("The relationships of the operators are not applied."));
    if (outcome.value === "queued") return ok(undefined);
  }
}

/**
 * Queues the relationship changes of the operators and of the service for demos and erases the identity
 * data of removed ones, under the advisory lock of the sync.
 *
 * @param context - The context of the application.
 * @param transaction - The transaction of the operator partition.
 * @param configured - The ids of the configured operators.
 * @returns `waiting` while changes of another replica are open, `queued` or `done`, or why SpiceDB could not be read.
 */
async function queueOperatorChanges(
  transaction: ITenantTransaction,
  configured: ReadonlySet<string>,
): Promise<IResult<"waiting" | "queued" | "done", IRequestError>> {
  await transaction.database.execute(sql`select pg_advisory_xact_lock(${OPERATOR_SYNC_LOCK_KEY})`);
  // SpiceDB does not show them yet, so they would be queued again.
  if (await hasOpenRelationships(transaction)) return ok("waiting");
  const demoService = usePlatformConfig().demos.service;
  const operators = await queueInstallationRelation(transaction, {
    relation: "member",
    subjectType: "operator",
    configured,
  });
  if (!operators.isOk) return operators;
  const demoManager = await queueInstallationRelation(transaction, {
    relation: "demo_manager",
    subjectType: "service_account",
    configured: new Set(demoService === undefined ? [] : [demoService.slug]),
  });
  if (!demoManager.isOk) return demoManager;
  const erased = await eraseRemovedOperators({ transaction, retainedIds: configured });
  if (!erased.isOk) return erased;
  if (!operators.value && !demoManager.value) return ok("done");
  await reserveQueuedRelationships(transaction);
  return ok("queued");
}
