import type { KeyVersions } from "./interfaces/KeyVersions.ts";
import { lookupOf } from "./lookupOf.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/** The subject's `lookup` under the current version and, while a rotation runs, the previous one. */
export interface SubjectLookups {
  readonly current: string;
  readonly all: readonly string[];
}

/** The subject's lookups under every active key version. */
export async function subjectLookups(
  context: PseudonymizerContext,
  versions: KeyVersions,
  tenantId: string,
  userId: string,
): Promise<SubjectLookups> {
  const current = lookupOf(
    await context.keys.keyOf({ tenantId, version: versions.current }),
    tenantId,
    userId,
  );
  if (versions.previous === undefined) return { current, all: [current] };
  const previousKey = await context.keys.keyOf({ tenantId, version: versions.previous });
  return { current, all: [current, lookupOf(previousKey, tenantId, userId)] };
}
