/**
 * The names of the definitions of a SpiceDB schema text.
 *
 * @param schema - The schema in SpiceDB's text form, searched line by line for `definition <name>`.
 * @returns The names in the order of the text, empty when it defines none.
 */
export function definitionNamesOf(schema: string): string[] {
  return [...schema.matchAll(/^\s*definition\s+([a-z0-9_/]+)/gmu)].flatMap((match) =>
    match[1] === undefined ? [] : [match[1]],
  );
}
