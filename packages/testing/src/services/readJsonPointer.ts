/**
 * The value at a JSON pointer (RFC 6901) such as `/data/attributes/email`,
 * or `undefined` when the document has nothing there.
 *
 * @param document - The parsed JSON to look into.
 * @param pointer - The RFC 6901 pointer; `""` points at the whole document.
 * @returns The value at the pointer, or `undefined` when nothing is there.
 */
export function readJsonPointer(document: unknown, pointer: string): unknown {
  if (pointer === "") return document;
  return pointer
    .slice(1)
    .split("/")
    .map((token) => token.replaceAll("~1", "/").replaceAll("~0", "~"))
    .reduce<unknown>(
      (value, token) =>
        value !== null && typeof value === "object" ? (value as Record<string, unknown>)[token] : undefined,
      document,
    );
}
