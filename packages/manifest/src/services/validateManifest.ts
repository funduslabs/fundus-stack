import { err, FundusError, ok, type IResult } from "@fundusstack/core";
import type { FundusManifest } from "../interfaces/FundusManifest.ts";
import { manifestMaxBytes } from "../constants/manifestMaxBytes.ts";
import { manifestSchema } from "../schemas/manifestSchema.ts";

/**
 * Validates a value, typically the parsed body of `fundus-manifest`,
 * against {@link manifestSchema} and the size limit of
 * {@link manifestMaxBytes} as JSON. On success returns the manifest with
 * every default applied; otherwise a `FundusError` (`invalid_manifest`,
 * status 422) that lists every problem with its location in
 * `details.problems`. Never throws for a parsed JSON value.
 */
export function validateManifest(value: unknown): IResult<FundusManifest, FundusError> {
  if (new TextEncoder().encode(JSON.stringify(value) ?? "").length > manifestMaxBytes) {
    return invalid([`the manifest is larger than ${manifestMaxBytes} bytes.`]);
  }
  const result = manifestSchema.safeParse(value);
  if (result.success) return ok(result.data);
  return invalid(
    result.error.issues.map((issue) =>
      issue.path.length === 0 ? issue.message : `${issue.path.join(".")}: ${issue.message}`,
    ),
  );
}

/** The `invalid_manifest` error listing these problems. */
function invalid(problems: string[]): IResult<never, FundusError> {
  return err(
    new FundusError("invalid_manifest", `Invalid manifest:\n  - ${problems.join("\n  - ")}`, {
      status: 422,
      details: { problems },
    }),
  );
}
