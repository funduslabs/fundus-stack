import { validateManifest } from "@funduslabs/manifest";
import type { ProductConfig } from "../../../shared/products/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ManifestReading } from "../interfaces/ManifestReading.ts";
import { manifestUrlOf } from "../mappers/manifestUrlOf.ts";
import { manifestMismatchOf } from "./manifestMismatchOf.ts";

/**
 * Reads a product's manifest from `<origin>/fundus-manifest.json` within
 * `durations.manifestTimeout`: `unreachable` when it cannot be fetched or
 * is not JSON, `incompatible` when it is invalid or does not fit,
 * otherwise `available` with the manifest. Never throws.
 */
export async function readManifest(
  context: ApplicationContext,
  product: ProductConfig,
): Promise<ManifestReading> {
  let body: unknown;
  try {
    const response = await fetch(manifestUrlOf(product), {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(context.config.durations.manifestTimeout),
    });
    if (!response.ok) return { status: "unreachable", reason: `the manifest answered ${response.status}` };
    body = await response.json();
  } catch (error) {
    return { status: "unreachable", reason: error instanceof Error ? error.message : String(error) };
  }
  const validated = validateManifest(body);
  if (!validated.ok) return { status: "incompatible", reason: "the manifest is invalid" };
  const mismatch = manifestMismatchOf(product, validated.value, context.build.version);
  if (mismatch !== undefined) return { status: "incompatible", reason: mismatch };
  return { status: "available", manifest: validated.value };
}
