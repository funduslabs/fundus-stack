import { type IError, type IResult, ok } from "@fundusstack/core";
import { currentKeyOf } from "./currentKeyOf.ts";
import type { KeyVersions } from "./interfaces/KeyVersions.ts";
import type { SubjectInput } from "./interfaces/SubjectInput.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";
import { storedKeyOf } from "./storedKeyOf.ts";

/** The subject's `lookup` under the current version and, while a rotation runs, the previous one. */
export interface SubjectLookups {
  readonly current: string;
  readonly all: readonly string[];
}

/** The subject's lookups under every active key version; the current key is generated on first use. */
export async function subjectLookups(
  context: PseudonymizerContext,
  versions: KeyVersions,
  input: SubjectInput,
): Promise<IResult<SubjectLookups, IError>> {
  const { sql, tenantId, userId } = input;
  const currentKey = await currentKeyOf(context, { sql, tenantId, version: versions.current });
  if (!currentKey.isOk) return currentKey;
  const current = lookupOf(currentKey.value, tenantId, userId);
  if (versions.previous === undefined) return ok({ current, all: [current] });
  const previousKey = await storedKeyOf(context, { sql, tenantId, version: versions.previous });
  if (!previousKey.isOk) return previousKey;
  return ok({ current, all: [current, lookupOf(previousKey.value, tenantId, userId)] });
}
