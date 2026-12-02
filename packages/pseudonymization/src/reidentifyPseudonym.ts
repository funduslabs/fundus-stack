import { createEvent, FundusError } from "@funduslabs/core";
import { checkReidentificationApproval } from "./checkReidentificationApproval.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import type { Reidentification } from "./interfaces/Reidentification.ts";
import type { ReidentifyInput } from "./interfaces/ReidentifyInput.ts";
import { isPseudonym } from "./isPseudonym.ts";
import { lockSubject } from "./lockSubject.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { decryptSubject } from "./subjectCipher.ts";
import { subjectLookups } from "./subjectLookups.ts";

/**
 * Re-identification (ADR 0013 §1.3): only with an approved four-eyes
 * request about this pseudonym, by its requester, and each approval once
 * (recorded in `<prefix>_reidentification`). Returns the user id and the
 * event `<event_prefix>.pseudonym_reidentified`, whose `data` holds only
 * the approval id: neither the pseudonym nor the reason. The disclosure
 * takes the subject lock and checks the erasure journal, like assignment.
 */
export async function reidentifyPseudonym(
  context: PseudonymizerContext,
  input: ReidentifyInput,
): Promise<Reidentification> {
  const { sql, tenantId, pseudonym, approval, requester } = input;
  if (!isPseudonym(pseudonym)) throw new FundusError("bad_request", "Not a pseudonym (psn_…).");
  const now = input.now ?? new Date();
  checkReidentificationApproval(approval, {
    tenantId,
    pseudonym,
    requester,
    now,
    validFrom: context.approvalsValidFrom,
    maxAgeMs: context.approvalMaxAgeMs,
  });
  await checkTenantTransaction(sql, tenantId);
  const [row] = await sql.query(
    `select subject, key_version from ${context.names.mapping} where tenant_id = $1 and pseudonym = $2`,
    [tenantId, pseudonym],
  );
  if (row === undefined) throw notFound();
  const keyVersion = Number(row["key_version"]);
  const key = await context.keys.keyOf({ tenantId, version: keyVersion });
  const userId = decryptSubject(key, { tenantId, pseudonym, keyVersion }, String(row["subject"]));
  // Serialised with erasure: an erasure that journalled the subject, even one
  // whose product transaction rolled back, ends the link.
  const versions = await activeKeyVersions(context, sql, tenantId);
  const lookups = await subjectLookups(context, versions, tenantId, userId);
  await lockSubject(sql, context.names.lockScope, tenantId, lookups.current);
  const [still] = await sql.query(
    `select 1 from ${context.names.mapping} where tenant_id = $1 and pseudonym = $2`,
    [tenantId, pseudonym],
  );
  const erased = await context.journal.contains({
    tenantId,
    lookupOf: async (version) => lookupOf(await context.keys.keyOf({ tenantId, version }), tenantId, userId),
  });
  if (still === undefined || erased) throw notFound();
  // Claimed last, after the locks, so it cannot wait on a lock held by its own claimer.
  const used = await sql.query(
    `insert into ${context.names.reidentification} (tenant_id, approval_id) values ($1, $2)
     on conflict do nothing returning approval_id`,
    [tenantId, approval.id],
  );
  if (used.length === 0) {
    throw new FundusError(
      "approval_already_used",
      "This approval was already used for a re-identification.",
      {
        status: 409,
        details: { approvalId: approval.id },
      },
    );
  }
  const actor = {
    type: requester.type,
    id: requester.id,
    ...(requester.displayName ? { displayName: requester.displayName } : {}),
  };
  const event = createEvent({
    type: `${context.eventPrefix}.pseudonym_reidentified`,
    source: context.source,
    tenantId,
    actor,
    occurredAt: now,
    data: { approvalId: approval.id },
  });
  return { userId, event };
}

/** No mapping row, or the subject was erased: the same answer, so it tells nothing. */
function notFound(): FundusError {
  return new FundusError("pseudonym_not_found", "No person is linked to this pseudonym (any more).", {
    status: 404,
  });
}
