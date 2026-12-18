/** A tag of policy 06 § 6.3 (5) on a tag line of a feature file. */
const CONTRACT_TAG = /@(?:operation|event|webhook|mcp):\S+/gu;

/**
 * The tags of policy 06 § 6.3 (5) in a feature file, with the line of each
 * (1-based); tags in comments and step text are not counted.
 */
export function scenarioTagsOf(text: string): { readonly tag: string; readonly line: number }[] {
  return text
    .split("\n")
    .flatMap((content, index) =>
      content.trimStart().startsWith("@")
        ? [...content.matchAll(CONTRACT_TAG)].map((match) => ({ tag: match[0], line: index + 1 }))
        : [],
    );
}
