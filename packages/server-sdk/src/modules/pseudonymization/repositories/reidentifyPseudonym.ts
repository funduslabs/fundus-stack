import { createUuidV7, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkReidentificationApproval } from "../services/checkReidentificationApproval.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import type { IReidentification } from "../interfaces/IReidentification.ts";
import type { IReidentifyPseudonymArgs } from "../interfaces/IReidentifyPseudonymArgs.ts";
import { isErased } from "../services/isErased.ts";
import { isPseudonym } from "../services/isPseudonym.ts";
import { lockSubject } from "./lockSubject.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";
import { decryptSubject } from "../services/decryptSubject.ts";
import { subjectLookups } from "../services/subjectLookups.ts";

/**
 * Re-identification: only with an approved four-eyes
 * request about this pseudonym, by its requester, and each approval once
 * (recorded in `<prefix>_reidentification`). Returns the user id and the
 * event `<slug>.pseudonym.reidentified`, whose `data` holds only
 * the approval id: neither the pseudonym nor the reason. The disclosure
 * takes the subject lock and checks the erasure journal, like assignment.
 *
 * @param context - The tables, keys and journal of the pseudonymization.
 * @param input - The tenant transaction, the pseudonym, the approved request and who asks now.
 * @returns The user id and the event, `reidentification_not_approved` for an unfit approval, `approval_already_used`, or `pseudonym_not_found` when no person is linked any more.
 */
export async function reidentifyPseudonym(
  context: IPseudonymizerContext,
  input: IReidentifyPseudonymArgs,
): Promise<IResult<IReidentification, IError>> {
  const { sql, tenantId, pseudonym, approval, requester } = input;
  if (!isPseudonym(pseudonym)) return err({ code: "bad_request", detail: "Not a pseudonym (psn_…)." });
  const now = input.now ?? new Date();
  const approved = checkReidentificationApproval(approval, {
    tenantId,
    pseudonym,
    requester,
    now,
    validFrom: context.approvalsValidFrom,
    maxAgeMs: context.approvalMaxAgeMs,
  });
  if (!approved.isOk) return approved;
  const transaction = await checkTenantTransaction(sql, tenantId);
  if (!transaction.isOk) return transaction;
  const userId = await linkedUserOf(context, input);
  if (!userId.isOk) return userId;
  // Claimed last, after the locks, so it cannot wait on a lock held by its own claimer.
  const claimed = await claimApproval(context, input);
  if (!claimed.isOk) return claimed;
  const event = {
    id: createUuidV7(),
    type: `${context.slug}.pseudonym.reidentified`,
    tenantId,
    actor: { type: requester.type, id: requester.id },
    occurredAt: now.toISOString(),
    data: { approvalId: approval.id },
  };
  return ok({ userId: userId.value, event });
}

/** Records the approval as used; one used before is `approval_already_used`. */
async function claimApproval(
  context: IPseudonymizerContext,
  { sql, tenantId, approval }: IReidentifyPseudonymArgs,
): Promise<IResult<void, IError<"approval_already_used">>> {
  const used = await sql.query(
    `insert into ${context.names.reidentification} (tenant_id, approval_id) values ($1, $2)
     on conflict do nothing returning approval_id`,
    [tenantId, approval.id],
  );
  if (used.length > 0) return ok(undefined);
  return err({
    code: "approval_already_used",
    detail: "This approval was already used for a re-identification.",
    cause: { approvalId: approval.id },
  });
}

/**
 * The user a pseudonym is still linked to: decrypted from its row, then,
 * serialised with erasure, checked again, so an erasure that journalled the
 * subject, even one whose product transaction rolled back, ends the link.
 */
async function linkedUserOf(
  context: IPseudonymizerContext,
  input: IReidentifyPseudonymArgs,
): Promise<IResult<string, IError>> {
  const { sql, tenantId, pseudonym } = input;
  const [row] = await sql.query(
    `select subject, key_version from ${context.names.mapping} where tenant_id = $1 and pseudonym = $2`,
    [tenantId, pseudonym],
  );
  if (row === undefined) return notFound();
  const keyVersion = Number(row["key_version"]);
  const key = await storedKeyOf(context, { sql, tenantId, version: keyVersion });
  if (!key.isOk) return key;
  const userId = decryptSubject(key.value, { tenantId, pseudonym, keyVersion }, String(row["subject"]));
  if (!userId.isOk) return userId;
  const versions = await activeKeyVersions(context, sql, tenantId);
  if (!versions.isOk) return versions;
  const subject = { sql, tenantId, userId: userId.value };
  const lookups = await subjectLookups(context, versions.value, subject);
  if (!lookups.isOk) return lookups;
  await lockSubject({ sql, scope: context.names.lockScope, tenantId, lookup: lookups.value.current });
  const [still] = await sql.query(
    `select 1 from ${context.names.mapping} where tenant_id = $1 and pseudonym = $2`,
    [tenantId, pseudonym],
  );
  const erased = await isErased(context, subject);
  if (!erased.isOk) return erased;
  return still === undefined || erased.value ? notFound() : userId;
}

/** No mapping row, or the subject was erased: the same answer, so it tells nothing. */
function notFound(): IResult<never, IError<"pseudonym_not_found">> {
  return err({ code: "pseudonym_not_found", detail: "No person is linked to this pseudonym (any more)." });
}
