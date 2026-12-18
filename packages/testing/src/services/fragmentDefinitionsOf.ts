/** A `definition <name>` of a schema. */
const DEFINITION_PATTERN = /\bdefinition\s+([a-z0-9_/]+)/gu;

/** A `//` or `/* … *\/` comment. */
const COMMENT_PATTERN = /\/\/[^\n]*|\/\*[\s\S]*?\*\//gu;

/**
 * The definition names of a product's SpiceDB fragment in its namespace,
 * e.g. `notes/notebook`; comments and names outside the namespace are left out.
 */
export function fragmentDefinitionsOf(fragment: string, namespace: string): string[] {
  return [...fragment.replaceAll(COMMENT_PATTERN, " ").matchAll(DEFINITION_PATTERN)].flatMap((match) =>
    match[1]?.startsWith(`${namespace}/`) === true ? [match[1]] : [],
  );
}
