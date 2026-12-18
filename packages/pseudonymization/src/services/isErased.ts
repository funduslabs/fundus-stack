import { type IError, type IResult, ok } from "@fundusstack/core";
import type { SubjectInput } from "../interfaces/SubjectInput.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "../interfaces/PseudonymizerContext.ts";

/**
 * Whether the erasure journal lists the subject under a stored key version.
 * A version that is not stored (a restore brought back older keys) is
 * skipped: the journal also lists the subject under every version older
 * than it, and no restored row is under it.
 */
export function isErased(
  context: PseudonymizerContext,
  input: SubjectInput,
): Promise<IResult<boolean, IError>> {
  const { sql, tenantId, userId } = input;
  return context.journal.contains({
    tenantId,
    lookupOf: async (version) => {
      const key = await context.keys.keyOf({ sql, tenantId, version });
      if (!key.isOk) return key;
      return ok(key.value === undefined ? undefined : lookupOf(key.value, tenantId, userId));
    },
  });
}
