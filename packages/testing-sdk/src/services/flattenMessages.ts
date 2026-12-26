/**
 * The messages of a catalog by dotted key (`errors.notFound`), nested
 * objects flattened; a value that is no string is kept as its JSON.
 *
 * @param catalog - The parsed message catalog, or a value nested in it.
 * @param prefix - The dotted key of `catalog` within the whole catalog; empty at the top.
 * @returns The messages by dotted key.
 */
export function flattenMessages(catalog: unknown, prefix = ""): Map<string, string> {
  const messages = new Map<string, string>();
  if (catalog === null || typeof catalog !== "object" || Array.isArray(catalog)) {
    messages.set(prefix, typeof catalog === "string" ? catalog : JSON.stringify(catalog));
    return messages;
  }
  for (const [key, value] of Object.entries(catalog)) {
    for (const [name, text] of flattenMessages(value, prefix === "" ? key : `${prefix}.${key}`)) {
      messages.set(name, text);
    }
  }
  return messages;
}
