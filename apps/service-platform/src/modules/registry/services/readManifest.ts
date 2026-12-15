import { manifestMaxBytes, validateManifest } from "@fundusstack/manifest";
import type { ProductConfig } from "../../../shared/products/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ManifestReading } from "../interfaces/ManifestReading.ts";
import { manifestUrlsOf } from "../mappers/manifestUrlsOf.ts";
import { manifestMismatchOf } from "./manifestMismatchOf.ts";
import { readLimitedText } from "./readLimitedText.ts";

/** A JSON media type: `application/json` or `…+json`, with any parameters. */
const JSON_CONTENT_TYPE_PATTERN = /^application\/(?:[\w.-]+\+)?json\s*(?:;|$)/iu;

/** How many problems of an invalid manifest the reason lists. */
const LISTED_PROBLEMS = 5;

/**
 * Reads a product's manifest (`manifestUrlsOf`; the earlier path only when
 * the current one answers `404`): `GET` without credentials, within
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
  let text: string | undefined;
  try {
    const [url, earlierUrl] = manifestUrlsOf(product);
    let response = await request(context, url);
    if (response.status === 404) {
      await response.body?.cancel();
      response = await request(context, earlierUrl);
    }
    if (!response.ok) {
      await response.body?.cancel();
      return { status: "unreachable", reason: `the manifest answered ${response.status}` };
    }
    if (!JSON_CONTENT_TYPE_PATTERN.test(response.headers.get("content-type") ?? "")) {
      await response.body?.cancel();
      return { status: "unreachable", reason: "the manifest is not served as JSON" };
    }
    text = await readLimitedText(response, manifestMaxBytes);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { status: "unreachable", reason: `the manifest cannot be fetched: ${message}`, error };
  }
  if (text === undefined) {
    return { status: "incompatible", reason: `the manifest is larger than ${manifestMaxBytes} bytes` };
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return { status: "incompatible", reason: "the manifest is malformed JSON" };
  }
  const validated = validateManifest(body);
  if (!validated.isOk) {
    const problems = (validated.error.details?.["problems"] as string[] | undefined) ?? [];
    return {
      status: "incompatible",
      reason: `the manifest is invalid: ${problems.slice(0, LISTED_PROBLEMS).join("; ")}`,
    };
  }
  const mismatch = manifestMismatchOf(product, validated.value, context.build.version);
  if (mismatch !== undefined) return { status: "incompatible", reason: mismatch };
  return { status: "available", manifest: validated.value };
}

/** `GET` of a manifest address, without credentials and following no redirect. */
function request(context: ApplicationContext, url: string): Promise<Response> {
  return fetch(url, {
    headers: { accept: "application/json" },
    credentials: "omit",
    redirect: "manual",
    signal: AbortSignal.timeout(context.config.durations.manifestTimeout),
  });
}
