import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import type { ISecretLocation } from "../interfaces/ISecretLocation.ts";
import type { ISecretSourceResult } from "../interfaces/ISecretSourceResult.ts";

/** The most bytes of a value in UTF-8. */
const VALUE_MAX_BYTES = 65_536;
/** The error codes of one result a source may answer, and what the client reports for each. */
const RESULT_CODES: Readonly<Record<string, IErrorCode>> = {
  invalid_secret_path: "invalid_secret_path",
  forbidden: "secret_forbidden",
  secret_not_found: "secret_not_found",
} as const;
const answerSchema = z.object({
  meta: z.object({
    secret: z.array(
      z.object({
        path: z.string(),
        name: z.string(),
        value: z.string().optional(),
        error: z.object({ code: z.unknown() }).optional(),
      }),
    ),
  }),
});

/**
 * The results in an answer of `POST /secret-resolutions`: one per location,
 * in the same order, each with either a value or an error. Only the code of
 * an error is read, never its text.
 *
 * @param locations - The locations asked for, in order.
 * @param body - The parsed body of the answer.
 * @returns The results, or `undefined` for a body outside the contract.
 */
export function secretResultsOf(
  locations: readonly ISecretLocation[],
  body: unknown,
): readonly ISecretSourceResult[] | undefined {
  const secret = answerSchema.safeParse(body).data?.meta.secret;
  if (secret?.length !== locations.length) return undefined;
  const results: ISecretSourceResult[] = [];
  for (const [index, { path, name }] of locations.entries()) {
    const result = secret[index];
    if (result === undefined || result.path !== path || result.name !== name) return undefined;
    if ((result.value === undefined) === (result.error === undefined)) return undefined;
    results.push(resultOf({ path, name }, result.value, result.error?.code));
  }
  return results;
}

/** The result of one location: the value, or the error of a code the source answered. */
function resultOf(location: ISecretLocation, value: string | undefined, code: unknown): ISecretSourceResult {
  if (value !== undefined && Buffer.byteLength(value, "utf8") <= VALUE_MAX_BYTES)
    return { ...location, value };
  if (value !== undefined) {
    return {
      ...location,
      error: { code: "secret_source_rejected", detail: "The value is larger than 64 KiB." },
    };
  }
  const known = typeof code === "string" ? RESULT_CODES[code] : undefined;
  return {
    ...location,
    error: { code: known ?? "secret_source_rejected", detail: "The secret source answered no value." },
  };
}
