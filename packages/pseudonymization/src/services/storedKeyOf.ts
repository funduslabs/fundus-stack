import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IPseudonymKey } from "../interfaces/IPseudonymKey.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";

/**
 * The key of a version that has data under it; `pseudonym_key_missing` when it is not stored.
 *
 * @param context - The tenant keys of the pseudonymization.
 * @param input - The tenant transaction, the tenant and the key version.
 * @returns The key bytes, or `pseudonym_key_missing`.
 */
export async function storedKeyOf(
  context: IPseudonymizerContext,
  input: IPseudonymKey,
): Promise<IResult<Uint8Array, IError>> {
  const key = await context.keys.keyOf(input);
  if (!key.isOk) return key;
  if (key.value !== undefined) return ok(key.value);
  return err({
    code: "pseudonym_key_missing",
    detail: `No pseudonymization key of version ${input.version} is stored for the tenant.`,
  });
}
