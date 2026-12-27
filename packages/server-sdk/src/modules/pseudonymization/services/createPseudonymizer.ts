import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { activeKeyVersions } from "../repositories/activeKeyVersions.ts";
import { assignPseudonym } from "../repositories/assignPseudonym.ts";
import { checkTenantTransaction } from "../repositories/checkTenantTransaction.ts";
import { forgetSubject } from "../repositories/forgetSubject.ts";
import type { IPseudonymizer } from "../interfaces/IPseudonymizer.ts";
import type { ICreatePseudonymizerArgs } from "../interfaces/ICreatePseudonymizerArgs.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { finishTenantPurge } from "../repositories/finishTenantPurge.ts";
import { purgeTenant } from "../repositories/purgeTenant.ts";
import { reidentifyPseudonym } from "../repositories/reidentifyPseudonym.ts";
import { replayErasureJournal } from "../repositories/replayErasureJournal.ts";
import { rotateKeys } from "../repositories/rotateKeys.ts";
import { startKeyRotation } from "../repositories/startKeyRotation.ts";
import { tableNamesOf } from "./tableNamesOf.ts";

/** Default time an approval stays usable after it was approved. */
const DEFAULT_APPROVAL_MAX_AGE_MS = 86_400_000;

/** The slug of a service: lower-case words joined by `-`. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/**
 * The pseudonymization of one product: assignment,
 * re-identification with a four-eyes approval, erasure, key rotation,
 * journal replay and tenant purge over the mapping tables of
 * `pseudonymMigrationSql`. Bad tables, slug or initial version
 * are `invalid_config`.
 *
 * @param input - The tables, keys, journal, service slug and the options for key version and approvals.
 * @returns The pseudonymizer, or `invalid_config` for a bad option.
 */
export function createPseudonymizer(
  input: ICreatePseudonymizerArgs,
): IResult<IPseudonymizer, IError<"invalid_config">> {
  const options = optionsOf(input);
  if (!options.isOk) return options;
  const names = tableNamesOf(input.tables);
  if (!names.isOk) return names;
  const context: IPseudonymizerContext = {
    names: names.value,
    keys: input.keys,
    journal: input.journal,
    slug: input.slug,
    approvalsValidFrom: input.approvalsValidFrom,
    ...options.value,
  };
  return ok({
    assign: (work) => assignPseudonym(context, work),
    reidentify: (work) => reidentifyPseudonym(context, work),
    forget: (work) => forgetSubject(context, work),
    keyVersions: async (work) => {
      const checked = await checkTenantTransaction(work.sql, work.tenantId);
      return checked.isOk ? activeKeyVersions(context, work.sql, work.tenantId) : checked;
    },
    startKeyRotation: (work) => startKeyRotation(context, work),
    rotateKeys: (work) => rotateKeys(context, work),
    replayErasureJournal: (work) => replayErasureJournal(context, work),
    purgeTenant: (work) => purgeTenant(context, work),
    finishTenantPurge: (work) => finishTenantPurge(context, work),
  });
}

/** The initial key version and the approvals' maximum age, with their defaults; bad options are `invalid_config`. */
function optionsOf(
  input: ICreatePseudonymizerArgs,
): IResult<Pick<IPseudonymizerContext, "initialKeyVersion" | "approvalMaxAgeMs">, IError<"invalid_config">> {
  const initialKeyVersion = input.initialKeyVersion ?? 1;
  if (!Number.isSafeInteger(initialKeyVersion) || initialKeyVersion < 1) {
    return err({ code: "invalid_config", detail: "initialKeyVersion is an integer of at least 1." });
  }
  const approvalMaxAgeMs = input.approvalMaxAgeMs ?? DEFAULT_APPROVAL_MAX_AGE_MS;
  if (!Number.isSafeInteger(approvalMaxAgeMs) || approvalMaxAgeMs < 1) {
    return err({ code: "invalid_config", detail: "approvalMaxAgeMs is an integer of at least 1." });
  }
  if (input.approvalsValidFrom !== undefined && Number.isNaN(input.approvalsValidFrom.getTime())) {
    return err({ code: "invalid_config", detail: "approvalsValidFrom is not a valid time." });
  }
  if (!SLUG_PATTERN.test(input.slug)) {
    return err({ code: "invalid_config", detail: `slug must match ${SLUG_PATTERN}.` });
  }
  return ok({ initialKeyVersion, approvalMaxAgeMs });
}
