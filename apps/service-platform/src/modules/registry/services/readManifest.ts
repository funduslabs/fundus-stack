import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IProductConfig } from "../../../interfaces/IProductConfig.ts";
import type { IManifestReading } from "../interfaces/IManifestReading.ts";
import { manifestUrlOf } from "./manifestUrlOf.ts";
import { manifestMismatchOf } from "./manifestMismatchOf.ts";
import { readManifestFrom } from "./readManifestFrom.ts";
import { serviceBuild } from "../../../services/serviceBuild.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useInternalFetch } from "../../../clients/useInternalFetch.ts";

/**
 * Reads a product's manifest (`manifestUrlOf`): `GET` without credentials, within
 * `durations.manifestTimeout`, following no redirect, and only a JSON
 * content type. `unreachable` when it cannot be fetched, redirects or is
 * not served as JSON; `incompatible` when it is larger than 256 KiB,
 * malformed, invalid (`readManifestFrom`) or does not fit (`manifestMismatchOf`); otherwise `available` with the manifest.
 * Never throws.
 *
 * @param product - The configured product whose manifest is read.
 * @returns The reading: its status, the manifest when `available`, otherwise the reason.
 */
export async function readManifest(product: IProductConfig): Promise<IManifestReading> {
  const reading = await readManifestFrom(() => request(manifestUrlOf(product)));
  if (reading.manifest === undefined) return reading;
  const mismatch = manifestMismatchOf(product, reading.manifest, serviceBuild().version);
  return mismatch === undefined ? reading : { status: "incompatible", reason: mismatch };
}

/** `GET` of a manifest address, without credentials and following no redirect; over mutual TLS with `platform.http.tls`. Rejects when it fails. */
async function request(url: string): Promise<IResult<Response, Error>> {
  return ok(
    await useInternalFetch().fetch(url, {
      headers: { accept: "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(usePlatformConfig().durations.manifestTimeout),
    }),
  );
}
