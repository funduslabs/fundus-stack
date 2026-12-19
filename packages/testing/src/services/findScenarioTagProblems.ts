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
  const carried = new Map<string, string>();
  const problems: string[] = [];
  for (const feature of args.features) {
    for (const { tag, line } of scenarioTagsOf(feature.text)) {
      if (!carried.has(tag)) carried.set(tag, `${feature.path}:${line}`);
      if (!required.has(tag))
        problems.push(`${feature.path}:${line}: ${tag} names nothing the OpenAPI documents describe.`);
    }
  }
  for (const tag of [...required].toSorted()) {
    const where = carried.get(tag);
    if (where === undefined && !Object.hasOwn(pending, tag)) problems.push(`No scenario is tagged ${tag}.`);
    if (where !== undefined && Object.hasOwn(pending, tag))
      problems.push(`${where}: ${tag} is tagged now; remove it from the pending tags.`);
  }
  for (const tag of Object.keys(pending).toSorted())
    if (!required.has(tag))
      problems.push(`The pending tag ${tag} names nothing the OpenAPI documents describe.`);
  return problems;
}
