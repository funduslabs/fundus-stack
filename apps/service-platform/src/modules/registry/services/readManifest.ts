import { attempt, attemptSync, err, type IResult, ok } from "@fundusstack/core";
import { manifestMaxBytes, validateManifest } from "@fundusstack/manifest";
import type { ProductConfig } from "../../../interfaces/ProductConfig.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { ManifestReading } from "../interfaces/ManifestReading.ts";
import { manifestUrlOf } from "./manifestUrlOf.ts";
import { manifestMismatchOf } from "./manifestMismatchOf.ts";
import { readLimitedText } from "./readLimitedText.ts";
import { SERVICE_BUILD } from "../../../constants/SERVICE_BUILD.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/** A JSON media type: `application/json` or `…+json`, with any parameters. */
const JSON_CONTENT_TYPE_PATTERN = /^application\/(?:[\w.-]+\+)?json\s*(?:;|$)/iu;

/** How many problems of an invalid manifest the reason lists. */
const LISTED_PROBLEMS = 5;

/**
 * Reads a product's manifest (`manifestUrlOf`): `GET` without credentials, within
 * `durations.manifestTimeout`, following no redirect, and only a JSON
 * content type. `unreachable` when it cannot be fetched, redirects or is
 * not served as JSON; `incompatible` when it is larger than 256 KiB,
 * malformed, invalid or does not fit (`manifestMismatchOf`); otherwise `available` with the manifest.
 * Never throws.
 */
export async function readManifest(
  context: ApplicationContext,
  product: ProductConfig,
): Promise<ManifestReading> {
  const fetched = await attempt(() => fetchManifestText(context, product));
  if (!fetched.isOk) {
    const error = fetched.error;
    const message = error instanceof Error ? error.message : String(error);
    return { status: "unreachable", reason: `the manifest cannot be fetched: ${message}`, error };
  }
  if (!fetched.value.isOk) return fetched.value.error;
  const text = fetched.value.value;
  if (text === undefined) {
    return { status: "incompatible", reason: `the manifest is larger than ${manifestMaxBytes} bytes` };
  }
  const body = attemptSync((): unknown => JSON.parse(text));
  if (!body.isOk) return { status: "incompatible", reason: "the manifest is malformed JSON" };
  const validated = validateManifest(body.value);
  if (!validated.isOk) {
    const problems = (validated.error.details?.["problems"] as string[] | undefined) ?? [];
    return {
      status: "incompatible",
      reason: `the manifest is invalid: ${problems.slice(0, LISTED_PROBLEMS).join("; ")}`,
    };
  }
  const mismatch = manifestMismatchOf(product, validated.value, SERVICE_BUILD.version);
  if (mismatch !== undefined) return { status: "incompatible", reason: mismatch };
  return { status: "available", manifest: validated.value };
}

/**
 * The text of the manifest, `undefined` when it is larger than
 * `manifestMaxBytes`, or the `unreachable` reading of an answer that is no
 * manifest. A failed fetch rejects; `readManifest` turns that into a reading.
 */
async function fetchManifestText(
  context: ApplicationContext,
  product: ProductConfig,
): Promise<IResult<string | undefined, ManifestReading>> {
  const response = await request(context, manifestUrlOf(product));
  if (!response.ok) {
    await response.body?.cancel();
    return err({ status: "unreachable", reason: `the manifest answered ${response.status}` });
  }
  if (!JSON_CONTENT_TYPE_PATTERN.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    return err({ status: "unreachable", reason: "the manifest is not served as JSON" });
  }
  return ok(await readLimitedText(response, manifestMaxBytes));
}

/** `GET` of a manifest address, without credentials and following no redirect; over mutual TLS with `platform.http.tls`. */
function request(context: ApplicationContext, url: string): Promise<Response> {
  return context.internalFetch(url, {
    headers: { accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(usePlatformConfig().durations.manifestTimeout),
  });
}
