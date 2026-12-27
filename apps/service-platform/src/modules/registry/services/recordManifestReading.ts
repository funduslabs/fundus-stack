import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { IManifestWorkerArgs } from "../interfaces/IManifestWorkerArgs.ts";
import type { IRecordManifestReadingArgs } from "../interfaces/IRecordManifestReadingArgs.ts";
import { lockCustomerService } from "../repositories/lockCustomerService.ts";
import { updateManifestColumns } from "../repositories/updateManifestColumns.ts";

/** The state of a customer service's manifest after each status of a reading. */
const STATE_OF_STATUS = {
  available: "valid",
  incompatible: "invalid",
  unreachable: "unreachable",
} as const;

/**
 * Records what reading the manifest of a claimed customer service gave
 * (`Components and deployment.md`, Manifest of a service (4)): a valid
 * manifest becomes the service's, with the time of the fetch, and its
 * permissions apply to the tenant's access
 * (`changeCustomerServicePermissions`) when they differ from the last
 * manifest's; an invalid or unreachable one only sets the state and the
 * reason, so the last valid manifest stays in use. A reading of a service
 * that is gone, or whose URL or authority changed after the claim, is not
 * recorded; the changed service is due again.
 *
 * @param context - The logger and span of the worker's round.
 * @param input - The claimed service, its reading and the writes of access.
 */
export async function recordManifestReading(
  context: IWorkContext,
  input: IRecordManifestReadingArgs & IManifestWorkerArgs,
): Promise<void> {
  const { claimed } = input;
  const hasQueued = await withTenantTransaction(context, {
    tenantId: claimed.tenantId,
    work: async (transaction) => {
      const current = await lockCustomerService(transaction, { customerServiceId: claimed.id });
      if (
        current === undefined ||
        current.url !== claimed.url ||
        current.certificateAuthority !== claimed.certificateAuthority
      )
        return false;
      return record(transaction, { ...input, current });
    },
  });
  if (hasQueued) await applyQueuedRelationships(context, { tenantId: claimed.tenantId });
}

/** Writes the reading in the transaction; tells whether relationship changes were queued. */
async function record(
  transaction: ITenantTransaction,
  input: IRecordManifestReadingArgs & IManifestWorkerArgs & { readonly current: ICustomerService },
): Promise<boolean> {
  const { current, reading } = input;
  const now = new Date();
  const manifest = reading.status === "available" ? reading.manifest : undefined;
  if (manifest === undefined) {
    await updateManifestColumns(transaction, {
      customerServiceId: current.id,
      changes: {
        manifestState: STATE_OF_STATUS[reading.status],
        manifestReason: reading.reason ?? null,
        manifestCheckedAt: now,
      },
    });
    return false;
  }
  await updateManifestColumns(transaction, {
    customerServiceId: current.id,
    changes: {
      manifest,
      manifestState: "valid",
      manifestReason: null,
      manifestFetchedAt: now,
      manifestCheckedAt: now,
    },
  });
  const declared = namesOf(manifest);
  const before = current.manifest === null ? undefined : namesOf(current.manifest);
  if (before !== undefined && sameNames(before, declared)) return false;
  await input.access.changeCustomerServicePermissions({
    transaction,
    slug: current.slug,
    declared,
    dropped: (before ?? []).filter((name) => !declared.includes(name)),
  });
  await reserveQueuedRelationships(transaction);
  return true;
}

/** The names of the permissions a manifest declares. */
function namesOf(manifest: IFundusManifest): string[] {
  return manifest.permissions.map((permission) => permission.name);
}

/** Whether two lists hold the same names. */
function sameNames(first: readonly string[], second: readonly string[]): boolean {
  return first.length === second.length && first.every((name) => second.includes(name));
}
