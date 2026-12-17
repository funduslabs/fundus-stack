import type { ProductStatus } from "../../../shared/products/interfaces/ProductStatus.ts";
import type { ManifestOutcomeInput } from "../interfaces/ManifestOutcomeInput.ts";
import type { ManifestReading } from "../interfaces/ManifestReading.ts";
import { manifestMismatchOf } from "./manifestMismatchOf.ts";

/**
 * What the registry makes of a reading (`Components and deployment.md`,
 * "Manifest of a service" (6)): a manifest that cannot be fetched leaves the
 * product in use with its last valid one, so it stays `available`. It is off
 * without one, when the last one does not fit this platform any more, and
 * when the last one read was refused: then it stays `incompatible` for the
 * reason stored then.
 */
export function registeredOutcomeOf(input: ManifestOutcomeInput): ManifestReading {
  const { reading, stored, previous } = input;
  const manifest = reading.manifest ?? stored;
  const outcome = (status: ProductStatus, reason: string | undefined): ManifestReading => ({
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
