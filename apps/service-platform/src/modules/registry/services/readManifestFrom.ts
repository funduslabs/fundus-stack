import { attempt, attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { MANIFEST_MAX_BYTES, validateManifest } from "@fundusstack/platform-sdk/manifest";
import type { IManifestReading } from "../interfaces/IManifestReading.ts";
import { readLimitedText } from "./readLimitedText.ts";

/** A JSON media type: `application/json` or `…+json`, with any parameters. */
const JSON_CONTENT_TYPE_PATTERN = /^application\/(?:[\w.-]+\+)?json\s*(?:;|$)/iu;

/** How many problems of an invalid manifest the reason lists. */
const LISTED_PROBLEMS = 5;

/**
 * Reads a manifest from the answer of `request`, of a product or of a
 * customer service: `unreachable` when it cannot be fetched, does not answer
 * `2xx` or is not served as JSON; `incompatible` when it is larger than
 * `MANIFEST_MAX_BYTES`, malformed or invalid (`validateManifest`);
 * otherwise `available` with the manifest. Whether it fits the product or
 * service is the caller's check. Never throws.
 *
 * @param request - Fetches the manifest; an error or a rejection is `unreachable`.
 * @returns The reading: its status, the manifest when `available`, otherwise the reason.
 */
export async function readManifestFrom(
  request: () => Promise<IResult<Response, Error>>,
): Promise<IManifestReading> {
  const fetched = await attempt(() => fetchManifestText(request));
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
 * `MANIFEST_MAX_BYTES`, or the `unreachable` reading of an answer that is no
 * manifest. A fetch that rejects is turned into a reading by `readManifestFrom`.
 */
async function fetchManifestText(
  request: () => Promise<IResult<Response, Error>>,
): Promise<IResult<string | undefined, IManifestReading>> {
  const answer = await request();
  if (!answer.isOk) {
    return err({
      status: "unreachable",
      reason: `the manifest cannot be fetched: ${answer.error.message}`,
      error: answer.error,
    });
  }
  const response = answer.value;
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
