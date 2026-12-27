import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ISubject } from "../interfaces/ISubject.ts";
import { lookupOf } from "./lookupOf.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";

/**
 * Whether the erasure journal lists the subject under a stored key version.
 * A version that is not stored (a restore brought back older keys) is
 * skipped: the journal also lists the subject under every version older
 * than it, and no restored row is under it.
 *
 * @param context - The tables, keys and journal of the pseudonymization.
 * @param input - The tenant transaction, the tenant and the user to look up.
 * @returns Whether the subject is erased, or the error of the key store or the journal.
 */
export function isErased(context: IPseudonymizerContext, input: ISubject): Promise<IResult<boolean, IError>> {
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
