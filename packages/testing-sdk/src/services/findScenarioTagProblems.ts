import type { IFindScenarioTagProblemsArgs } from "../interfaces/IFindScenarioTagProblemsArgs.ts";
import { requiredScenarioTagsOf } from "./requiredScenarioTagsOf.ts";
import { scenarioTagsOf } from "./scenarioTagsOf.ts";

/**
 * Compares the tags of a service's scenarios with its OpenAPI documents
 * (policy 06 § 6.3 (5), 04 § 4.2 (2)), without running them: a required tag
 * that no scenario carries, a tag that names no documented operation and
 * status, event, webhook or tool, and a pending tag that a scenario carries
 * by now are each a problem.
 *
 * @param args - The OpenAPI documents, the feature files with their paths and texts, and the tags still pending.
 * @returns The problems, one line each; none when the tags match.
 */
export function findScenarioTagProblems(args: IFindScenarioTagProblemsArgs): string[] {
  const required = requiredScenarioTagsOf(args.documents);
  const pending = args.pending ?? {};
  const tagged = args.features.flatMap((feature) =>
    scenarioTagsOf(feature.text).map(({ tag, line }) => ({ tag, where: `${feature.path}:${line}` })),
  );
  const carried = new Map<string, string>();
  for (const { tag, where } of tagged) if (!carried.has(tag)) carried.set(tag, where);
  return [
    ...tagged
      .filter(({ tag }) => !required.has(tag))
      .map(({ tag, where }) => `${where}: ${tag} names nothing the OpenAPI documents describe.`),
    ...[...required]
      .toSorted()
      .flatMap((tag) => requiredTagProblemsOf(tag, carried.get(tag), Object.hasOwn(pending, tag))),
    ...Object.keys(pending)
      .toSorted()
      .filter((tag) => !required.has(tag))
      .map((tag) => `The pending tag ${tag} names nothing the OpenAPI documents describe.`),
  ];
}

/**
 * The problem of a required tag: no scenario carries it and it is not
 * pending, or a scenario carries it at `where` although it is still pending.
 */
function requiredTagProblemsOf(tag: string, where: string | undefined, isPending: boolean): string[] {
  if (where === undefined) return isPending ? [] : [`No scenario is tagged ${tag}.`];
  return isPending ? [`${where}: ${tag} is tagged now; remove it from the pending tags.`] : [];
}
