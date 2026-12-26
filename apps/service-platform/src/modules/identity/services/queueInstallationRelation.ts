import { readRelationships, type IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { INSTALLATION_OBJECT } from "../../../constants/INSTALLATION_OBJECT.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import type { IInstallationRelation } from "../interfaces/IInstallationRelation.ts";

/**
 * Queues in the outbox what brings one relation of the installation in
 * SpiceDB in line with the configuration: the relationships of configured
 * subjects that are missing, and the deletion of all others.
 *
 * @param transaction - The transaction of the operator partition, which holds the lock of the sync.
 * @param input - The relation and its configured subjects.
 * @returns Whether anything was queued, or why SpiceDB could not be read.
 */
export async function queueInstallationRelation(
  transaction: ITenantTransaction,
  input: IInstallationRelation,
): Promise<IResult<boolean, IRequestError>> {
  const { relation, subjectType, configured } = input;
  const filter = { resourceType: INSTALLATION_OBJECT.type, resourceId: INSTALLATION_OBJECT.id, relation };
  const stored = await readRelationships(useSpiceDb(), { filter, consistency: { kind: "full" } });
  if (!stored.isOk) return err(spiceDbFailure(stored.error));
  const held = new Set(stored.value.map((relationship) => relationship.subject.id));
  const added = [...configured].filter((id) => !held.has(id));
  const removed = [...held].filter((id) => !configured.has(id));
  const updates = added.map((id): IRelationshipUpdate => ({
    operation: "touch",
    relationship: { resource: INSTALLATION_OBJECT, relation, subject: { type: subjectType, id } },
  }));
  await enqueueRelationshipWrite(transaction, { updates });
  for (const id of removed) {
    await enqueueRelationshipDelete(transaction, {
      filter: { ...filter, subject: { type: subjectType, id } },
    });
  }
  return ok(added.length + removed.length > 0);
}
