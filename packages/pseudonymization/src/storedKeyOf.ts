import { FundusError } from "@fundusstack/core";
import type { PseudonymKeyInput } from "./interfaces/PseudonymKeyInput.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/** The key of a version that has data under it; `pseudonym_key_missing` when it is not stored. */
export async function storedKeyOf(
  context: PseudonymizerContext,
  input: PseudonymKeyInput,
): Promise<Uint8Array> {
  const key = await context.keys.keyOf(input);
  if (key !== undefined) return key;
  throw new FundusError(
    "pseudonym_key_missing",
    `No pseudonymization key of version ${input.version} is stored for the tenant.`,
    { status: 500, details: { version: input.version } },
  );
}
