import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { currentKeyOf } from "../repositories/currentKeyOf.ts";
import type { IKeyVersions } from "../interfaces/IKeyVersions.ts";
import type { ISubjectLookups } from "../interfaces/ISubjectLookups.ts";
import type { ISubject } from "../interfaces/ISubject.ts";
import { lookupOf } from "./lookupOf.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { storedKeyOf } from "./storedKeyOf.ts";

/**
 * The subject's lookups under every active key version; the current key is generated on first use.
 *
 * @param context - The tables and tenant keys of the pseudonymization.
 * @param versions - The tenant's active key versions.
 * @param input - The tenant transaction, the tenant and the user.
 * @returns The `lookup` under the current version and under every active one, or the error of the key store.
 */
export async function subjectLookups(
  context: IPseudonymizerContext,
  versions: IKeyVersions,
  input: ISubject,
): Promise<IResult<ISubjectLookups, IError>> {
  const { sql, tenantId, userId } = input;
  const currentKey = await currentKeyOf(context, { sql, tenantId, version: versions.current });
  if (!currentKey.isOk) return currentKey;
  const current = lookupOf(currentKey.value, tenantId, userId);
  if (versions.previous === undefined) return ok({ current, all: [current] });
  const previousKey = await storedKeyOf(context, { sql, tenantId, version: versions.previous });
  if (!previousKey.isOk) return previousKey;
  return ok({ current, all: [current, lookupOf(previousKey.value, tenantId, userId)] });
}
