/**
 * The names of the definitions of a SpiceDB schema text.
 */
export function definitionNamesOf(schema: string): string[] {
  return [...schema.matchAll(/^\s*definition\s+([a-z0-9_/]+)/gmu)].flatMap((match) =>
    match[1] === undefined ? [] : [match[1]],
  );
}
