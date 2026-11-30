import { sql } from "drizzle-orm";
import { type DatabaseContext, withLicenseSweeperTransaction } from "../../../shared/database/index.ts";
import type { DueLicense } from "../interfaces/DueLicense.ts";
import type { FindDueLicensesInput } from "../interfaces/FindDueLicensesInput.ts";

/**
 * Finds licenses of every tenant whose stored status is out of date: a
 * trial past `trial_ends_at`, an active or cancelled license past
 * `ends_at`, or an expired license past `data_retained_until` without
 * `license.data_purge_due` yet. Read under the `license_sweeper` policy;
 * each license is then changed in its tenant's transaction.
 */
export async function findDueLicenses(
  context: DatabaseContext,
  input: FindDueLicensesInput,
): Promise<DueLicense[]> {
  return withLicenseSweeperTransaction(context, async (database) => {
    const rows = await database.execute<DueLicense>(sql`
      select tenant_id as "tenantId", id from platform.registry_license
      where (status = 'trial' and trial_ends_at <= now())
        or (status in ('active', 'cancelled') and ends_at <= now())
        or (status = 'expired' and data_purge_due_at is null and data_retained_until <= now())
      limit ${input.limit}`);
    return [...rows];
  });
}
