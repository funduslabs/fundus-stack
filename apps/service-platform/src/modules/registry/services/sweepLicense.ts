import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/index.ts";
import type { DueLicense } from "../interfaces/DueLicense.ts";
import type { LicenseSweep } from "../interfaces/LicenseSweep.ts";
import { licenseSweepOf } from "../mappers/licenseSweepOf.ts";
import { lockLicense } from "../repositories/lockLicense.ts";
import { applyLicenseSweep } from "./applyLicenseSweep.ts";

/**
 * Brings one due license up to date in its tenant's transaction
 * (`licenseSweepOf`): expires it, emits `license.expired` and takes the
 * tenant's access to the product in SpiceDB, or emits
 * `license.data_purge_due` once its data retention passed. The license is
 * locked and decided again, so a change made meanwhile, or another
 * replica's sweeper, wins.
 */
export async function sweepLicense(context: ApplicationContext, due: DueLicense): Promise<void> {
  const sweep = await withTenantTransaction(context, {
    tenantId: due.tenantId,
    work: async (transaction): Promise<LicenseSweep> => {
      const license = await lockLicense(transaction, { licenseId: due.id });
      if (license === undefined) return { kind: "none" };
      const decided = licenseSweepOf({
        license,
        now: new Date(),
        dataRetentionDays: context.config.licensing.dataRetentionDays,
      });
      if (decided.kind !== "none") await applyLicenseSweep(context, { transaction, license, sweep: decided });
      return decided;
    },
  });
  if (sweep.kind === "expire") await applyQueuedRelationships(context, { tenantId: due.tenantId });
}
