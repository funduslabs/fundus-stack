import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { PseudonymKeyInput } from "../interfaces/PseudonymKeyInput.ts";
import type { PseudonymizerContext } from "../interfaces/PseudonymizerContext.ts";

/** The key of a version that has data under it; `pseudonym_key_missing` when it is not stored. */
export async function storedKeyOf(
  context: PseudonymizerContext,
  input: PseudonymKeyInput,
): Promise<IResult<Uint8Array, IError>> {
  const key = await context.keys.keyOf(input);
  if (!key.isOk) return key;
  if (key.value !== undefined) return ok(key.value);
  return err({
    code: "pseudonym_key_missing",
    detail: `No pseudonymization key of version ${input.version} is stored for the tenant.`,
  });
}
