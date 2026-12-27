import { RATE_LIMIT_STATUS } from "../constants/RATE_LIMIT_STATUS.ts";
import type { IFindScenarioTagProblemsArgs } from "../interfaces/IFindScenarioTagProblemsArgs.ts";
import { documentedScenarioTagsOf } from "./documentedScenarioTagsOf.ts";
import { scenarioTagsOf } from "./scenarioTagsOf.ts";

/**
 * Compares the tags of a service's scenarios with its OpenAPI documents
 * (policy 06 § 6.3 (5), 04 § 4.2 (2)), without running them: a tag of
 * something documented that no scenario carries, a tag that names no
 * documented operation and status, event, webhook or tool, and a pending tag
 * that a scenario carries by now are each a problem. A scenario may, but need
 * not, carry the tag of a documented `429` (`RATE_LIMIT_STATUS`).
 *
 * @param args - The OpenAPI documents, the feature files with their paths and texts, and the tags still pending.
 * @returns The problems, one line each; none when the tags match.
 */
export function findScenarioTagProblems(args: IFindScenarioTagProblemsArgs): string[] {
  const documented = documentedScenarioTagsOf(args.documents);
  const pending = args.pending ?? {};
  const tagged = args.features.flatMap((feature) =>
    scenarioTagsOf(feature.text).map(({ tag, line }) => ({ tag, where: `${feature.path}:${line}` })),
  );
  const carried = new Map<string, string>();
  for (const { tag, where } of tagged) if (!carried.has(tag)) carried.set(tag, where);
  return [
    ...tagged
      .filter(({ tag }) => !documented.has(tag))
      .map(({ tag, where }) => `${where}: ${tag} names nothing the OpenAPI documents describe.`),
    ...[...documented]
      .toSorted()
      .flatMap((tag) => documentedTagProblemsOf(tag, carried.get(tag), Object.hasOwn(pending, tag))),
    ...Object.keys(pending)
      .toSorted()
      .filter((tag) => !documented.has(tag))
      .map((tag) => `The pending tag ${tag} names nothing the OpenAPI documents describe.`),
  ];
}

/**
 * The problem of a documented tag: no scenario carries it and it is neither
 * pending nor of the rate limit status, or a scenario carries it at `where`
 * although it is still pending.
 */
function documentedTagProblemsOf(tag: string, where: string | undefined, isPending: boolean): string[] {
  if (where === undefined) return isPending || isRateLimitTag(tag) ? [] : [`No scenario is tagged ${tag}.`];
  return isPending ? [`${where}: ${tag} is tagged now; remove it from the pending tags.`] : [];
}

/** Whether the tag names the rate limit status of an operation. */
function isRateLimitTag(tag: string): boolean {
  return tag.startsWith("@operation:") && tag.endsWith(`:${RATE_LIMIT_STATUS}`);
}
