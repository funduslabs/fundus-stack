import { FundusError } from "@fundusstack/platform-sdk/core";

/**
 * The attributes and relationships a `422` of the platform points at
 * (`source.pointer` `/data/attributes/expiresAt` → `expiresAt`), so a form
 * can mark those fields.
 *
 * @param error The error of a write.
 * @returns The names of the invalid fields.
 */
export function invalidFieldsOf(error: unknown): ReadonlySet<string> {
  if (!(error instanceof FundusError) || error.status !== 422) return new Set();
  const errors = error.details?.["errors"];
  if (!Array.isArray(errors)) return new Set();
  return new Set(
    errors.flatMap((entry: unknown) => {
      const pointer = pointerOf(entry);
      const match =
        typeof pointer === "string" ? /^\/data\/(?:attributes|relationships)\/([^/]+)/u.exec(pointer) : null;
      return match?.[1] === undefined ? [] : [match[1]];
    }),
  );
}

/** The `source.pointer` of an error object of a JSON:API document, if it has one. */
function pointerOf(entry: unknown): unknown {
  if (typeof entry !== "object" || entry === null || !("source" in entry)) return undefined;
  const { source } = entry;
  if (typeof source !== "object" || source === null || !("pointer" in source)) return undefined;
  return source.pointer;
}
