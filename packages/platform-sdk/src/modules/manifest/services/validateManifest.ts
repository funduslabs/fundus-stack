import { err } from "../../core/services/err.ts";
import { FundusError } from "../../core/errors/FundusError.ts";
import { ok } from "../../core/services/ok.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IFundusManifest } from "../interfaces/IFundusManifest.ts";
import { MANIFEST_MAX_BYTES } from "../constants/MANIFEST_MAX_BYTES.ts";
import { manifestSchema } from "../schemas/manifestSchema.ts";

/**
 * Validates a value, typically the parsed body of `fundus-manifest`,
 * against {@link manifestSchema} and the size limit of
 * {@link MANIFEST_MAX_BYTES} as JSON. On success returns the manifest with
 * every default applied; otherwise a `FundusError` (`invalid_manifest`,
 * status 422) that lists every problem with its location in
 * `details.problems`. Never throws for a parsed JSON value.
 *
 * @param value - The value to check, typically the parsed JSON body of `fundus-manifest`.
 * @returns The manifest with every default applied, or `invalid_manifest` with the problems in `details.problems`.
 */
export function validateManifest(value: unknown): IResult<IFundusManifest, FundusError> {
  if (new TextEncoder().encode(JSON.stringify(value) ?? "").length > MANIFEST_MAX_BYTES) {
    return invalid([`the manifest is larger than ${MANIFEST_MAX_BYTES} bytes.`]);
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
function invalid(problems: readonly string[]): IResult<never, FundusError> {
  return err(
    new FundusError("invalid_manifest", `Invalid manifest:\n  - ${problems.join("\n  - ")}`, {
      status: 422,
      details: { problems },
    }),
  );
}
