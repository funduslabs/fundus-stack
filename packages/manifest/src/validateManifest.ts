import { err, FundusError, ok, type Result } from "@funduslabs/core";
import type { FundusManifest } from "./interfaces/FundusManifest.ts";
import { manifestSchema } from "./manifestSchema.ts";

/**
 * Validates a value, typically the parsed body of `fundus-manifest.json`,
 * against {@link manifestSchema}. On success returns the manifest with
 * every default applied; otherwise a `FundusError` (`invalid_manifest`,
 * status 422) that lists every problem with its location in
 * `details.problems`. Never throws for a parsed JSON value.
 */
export function validateManifest(value: unknown): Result<FundusManifest, FundusError> {
  const result = manifestSchema.safeParse(value);
  if (result.success) return ok(result.data);
  const problems = result.error.issues.map((issue) =>
    issue.path.length === 0 ? issue.message : `${issue.path.join(".")}: ${issue.message}`,
  );
  return err(
    new FundusError("invalid_manifest", `Invalid manifest:\n  - ${problems.join("\n  - ")}`, {
      status: 422,
      details: { problems },
    }),
  );
}
