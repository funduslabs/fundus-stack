import { FundusError } from "@fundusstack/core";

/**
 * The attributes and relationships a `422` of the platform points at
 * (`source.pointer` `/data/attributes/expiresAt` → `expiresAt`), so a form
 * can mark those fields.
 */
export function invalidFieldsOf(error: unknown): ReadonlySet<string> {
  if (!(error instanceof FundusError) || error.status !== 422) return new Set();
  const errors = error.details?.["errors"];
  if (!Array.isArray(errors)) return new Set();
  return new Set(
    errors.flatMap((entry: unknown) => {
      const pointer = (entry as { source?: { pointer?: unknown } } | null)?.source?.pointer;
      const match =
        typeof pointer === "string" ? /^\/data\/(?:attributes|relationships)\/([^/]+)/u.exec(pointer) : null;
      return match?.[1] === undefined ? [] : [match[1]];
    }),
  );
}
