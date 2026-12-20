/**
 * The `source.pointer` of every error of an answer.
 *
 * @param details The details of the `FundusError`.
 * @returns The pointers.
 */
export function pointersOf(details: unknown): string[] {
  if (typeof details !== "object" || details === null || !("errors" in details)) return [];
  const { errors } = details;
  if (!Array.isArray(errors)) return [];
  return errors.flatMap((entry: unknown) => {
    if (typeof entry !== "object" || entry === null || !("source" in entry)) return [];
    const { source } = entry;
    if (typeof source !== "object" || source === null || !("pointer" in source)) return [];
    return typeof source.pointer === "string" ? [source.pointer] : [];
  });
}
