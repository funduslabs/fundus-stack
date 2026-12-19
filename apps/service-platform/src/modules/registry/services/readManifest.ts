import { attempt, attemptSync, err, type IResult, ok } from "@fundusstack/core";
import { MANIFEST_MAX_BYTES, validateManifest } from "@fundusstack/manifest";
import type { IProductConfig } from "../../../interfaces/IProductConfig.ts";
import type { IManifestReading } from "../interfaces/IManifestReading.ts";
import { manifestUrlOf } from "./manifestUrlOf.ts";
import { manifestMismatchOf } from "./manifestMismatchOf.ts";
import { readLimitedText } from "./readLimitedText.ts";
import { serviceBuild } from "../../../services/serviceBuild.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useInternalFetch } from "../../../clients/useInternalFetch.ts";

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
 *
 * @param product - The configured product whose manifest is read.
 * @returns The reading: its status, the manifest when `available`, otherwise the reason.
 */
export async function readManifest(product: IProductConfig): Promise<IManifestReading> {
  const fetched = await attempt(() => fetchManifestText(product));
  if (!fetched.isOk) {
    const error = fetched.error;
    const message = error instanceof Error ? error.message : String(error);
    return { status: "unreachable", reason: `the manifest cannot be fetched: ${message}`, error };
  }
  if (!fetched.value.isOk) return fetched.value.error;
  const text = fetched.value.value;
  if (text === undefined) {
    return { status: "incompatible", reason: `the manifest is larger than ${MANIFEST_MAX_BYTES} bytes` };
  }
  const body = attemptSync((): unknown => JSON.parse(text));
  if (!body.isOk) return { status: "incompatible", reason: "the manifest is malformed JSON" };
  const validated = validateManifest(body.value);
  if (!validated.isOk) {
    const problems = problemsOf(validated.error.details?.["problems"]);
    return {
      status: "incompatible",
      reason: `the manifest is invalid: ${problems.slice(0, LISTED_PROBLEMS).join("; ")}`,
    };
  }
  const mismatch = manifestMismatchOf(product, validated.value, serviceBuild().version);
  if (mismatch !== undefined) return { status: "incompatible", reason: mismatch };
  return { status: "available", manifest: validated.value };
}

/** The problems `validateManifest` lists in `details.problems`; none when it lists none. */
function problemsOf(problems: unknown): readonly string[] {
  return Array.isArray(problems)
    ? problems.filter((problem): problem is string => typeof problem === "string")
    : [];
}

/**
 * The text of the manifest, `undefined` when it is larger than
 * `manifestMaxBytes`, or the `unreachable` reading of an answer that is no
 * manifest. A failed fetch rejects; `readManifest` turns that into a reading.
 */
async function fetchManifestText(
  product: IProductConfig,
): Promise<IResult<string | undefined, IManifestReading>> {
  const response = await request(manifestUrlOf(product));
  if (!response.ok) {
    await response.body?.cancel();
    return err({ status: "unreachable", reason: `the manifest answered ${response.status}` });
  }
  if (!JSON_CONTENT_TYPE_PATTERN.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    return err({ status: "unreachable", reason: "the manifest is not served as JSON" });
  }
  return ok(await readLimitedText(response, MANIFEST_MAX_BYTES));
}

/** `GET` of a manifest address, without credentials and following no redirect; over mutual TLS with `platform.http.tls`. */
function request(url: string): Promise<Response> {
  return useInternalFetch().fetch(url, {
    headers: { accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(usePlatformConfig().durations.manifestTimeout),
  });
}
