import type { LicenseSweep } from "../interfaces/LicenseSweep.ts";
import type { LicenseSweepInput } from "../interfaces/LicenseSweepInput.ts";
import { licenseStatusOf } from "./licenseStatusOf.ts";

/** Milliseconds of one day. */
const DAY_MS = 86_400_000;

/**
 * What the sweeper does with a license (ADR G-0012 §12.6): a trial or term
 * that ended expires at its end (`license.expired`, `dataRetainedUntil`
 * from `licensing.dataRetentionDays`, access revoked); an expired license
 * past `dataRetainedUntil` gets `license.data_purge_due` once; anything
 * else is left alone.
 */
export function licenseSweepOf(input: LicenseSweepInput): LicenseSweep {
  const { license, now } = input;
  if (license.status !== "expired" && licenseStatusOf(license, now) === "expired") {
    const endedAt = (license.status === "trial" ? license.trialEndsAt : license.endsAt) ?? now;
    const dataRetainedUntil = new Date(endedAt.getTime() + input.dataRetentionDays * DAY_MS);
    return {
      kind: "expire",
      changes: { status: "expired", expiredAt: endedAt, dataRetainedUntil, dataPurgeDueAt: null },
      event: { type: "license.expired", data: { dataRetainedUntil: dataRetainedUntil.toISOString() } },
    };
  }
  const retainedUntil = license.dataRetainedUntil;
  if (
    license.status === "expired" &&
    license.dataPurgeDueAt === null &&
    retainedUntil !== null &&
    retainedUntil.getTime() <= now.getTime()
  ) {
    return {
      kind: "purge_due",
      event: { type: "license.data_purge_due", data: { dataRetainedUntil: retainedUntil.toISOString() } },
    };
  }
  return { kind: "none" };
}
