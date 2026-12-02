import { FundusError } from "@funduslabs/core";
import { activeKeyVersions } from "./activeKeyVersions.ts";
import { assignPseudonym } from "./assignPseudonym.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { forgetSubject } from "./forgetSubject.ts";
import type { Pseudonymizer } from "./interfaces/Pseudonymizer.ts";
import type { PseudonymizerInput } from "./interfaces/PseudonymizerInput.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { finishTenantPurge } from "./finishTenantPurge.ts";
import { purgeTenant } from "./purgeTenant.ts";
import { reidentifyPseudonym } from "./reidentifyPseudonym.ts";
import { replayErasureJournal } from "./replayErasureJournal.ts";
import { rotateKeys } from "./rotateKeys.ts";
import { startKeyRotation } from "./startKeyRotation.ts";
import { tableNamesOf } from "./tableNamesOf.ts";

/** Default time an approval stays usable after it was approved. */
const DEFAULT_APPROVAL_MAX_AGE_MS = 24 * 60 * 60_000;

/** An event prefix: the product namespace in snake case (ADR G-0014). */
const EVENT_PREFIX_PATTERN = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/u;

/**
 * The pseudonymization of one product (ADR 0013): assignment,
 * re-identification with a four-eyes approval, erasure, key rotation,
 * journal replay and tenant purge over the mapping tables of
 * `pseudonymMigrationSql`. Bad tables, prefix, source or initial version
 * are `invalid_config`.
 */
export function createPseudonymizer(input: PseudonymizerInput): Pseudonymizer {
  const initialKeyVersion = input.initialKeyVersion ?? 1;
  if (!Number.isSafeInteger(initialKeyVersion) || initialKeyVersion < 1) {
    throw new FundusError("invalid_config", "initialKeyVersion is an integer of at least 1.");
  }
  const approvalMaxAgeMs = input.approvalMaxAgeMs ?? DEFAULT_APPROVAL_MAX_AGE_MS;
  if (!Number.isSafeInteger(approvalMaxAgeMs) || approvalMaxAgeMs < 1) {
    throw new FundusError("invalid_config", "approvalMaxAgeMs is an integer of at least 1.");
  }
  if (input.approvalsValidFrom !== undefined && Number.isNaN(input.approvalsValidFrom.getTime())) {
    throw new FundusError("invalid_config", "approvalsValidFrom is not a valid time.");
  }
  if (!EVENT_PREFIX_PATTERN.test(input.eventPrefix)) {
    throw new FundusError("invalid_config", `eventPrefix must match ${EVENT_PREFIX_PATTERN}.`);
  }
  if (!/^fundus-[a-z0-9-]+$/u.test(input.source)) {
    throw new FundusError("invalid_config", "source must be fundus-<slug>.");
  }
  const context: PseudonymizerContext = {
    names: tableNamesOf(input.tables),
    keys: input.keys,
    journal: input.journal,
    eventPrefix: input.eventPrefix,
    source: input.source,
    initialKeyVersion,
    approvalsValidFrom: input.approvalsValidFrom,
    approvalMaxAgeMs,
  };
  return {
    assign: (work) => assignPseudonym(context, work),
    reidentify: (work) => reidentifyPseudonym(context, work),
    forget: (work) => forgetSubject(context, work),
    keyVersions: async (work) => {
      await checkTenantTransaction(work.sql, work.tenantId);
      return activeKeyVersions(context, work.sql, work.tenantId);
    },
    startKeyRotation: (work) => startKeyRotation(context, work),
    rotateKeys: (work) => rotateKeys(context, work),
    replayErasureJournal: (work) => replayErasureJournal(context, work),
    purgeTenant: (work) => purgeTenant(context, work),
    finishTenantPurge: (work) => finishTenantPurge(context, work),
  };
}
