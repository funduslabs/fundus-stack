import type { IProductStatus } from "../../../interfaces/IProductStatus.ts";
import type { IRegisteredOutcomeOfArgs } from "../interfaces/IRegisteredOutcomeOfArgs.ts";
import type { IManifestReading } from "../interfaces/IManifestReading.ts";
import { manifestMismatchOf } from "./manifestMismatchOf.ts";

/**
 * What the registry makes of a reading (`Components and deployment.md`,
 * "Manifest of a service" (6)): a manifest that cannot be fetched leaves the
 * product in use with its last valid one, so it stays `available`. It is off
 * without one, when the last one does not fit this platform any more, and
 * when the last one read was refused: then it stays `incompatible` for the
 * reason stored then.
 *
 * @param input - The reading now, the last accepted manifest and what the registry stored last.
 * @returns The status to store, with the manifest to keep and the reason, if any.
 */
export function registeredOutcomeOf(input: IRegisteredOutcomeOfArgs): IManifestReading {
  const { reading, stored, previous } = input;
  const manifest = reading.manifest ?? stored;
  const outcome = (status: IProductStatus, reason: string | undefined): IManifestReading => ({
    status,
    ...(manifest === undefined ? {} : { manifest }),
    ...(reason === undefined ? {} : { reason }),
  });
  if (reading.status !== "unreachable" || stored === undefined)
    return outcome(reading.status, reading.reason);
  if (previous?.status === "incompatible") return outcome("incompatible", previous.reason ?? reading.reason);
  const mismatch = manifestMismatchOf(input.product, stored, input.platformVersion);
  if (mismatch !== undefined) return outcome("incompatible", mismatch);
  return outcome("available", `the last valid manifest is in use: ${reading.reason}`);
}
