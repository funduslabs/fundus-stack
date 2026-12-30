import type { IPluginProblem } from "@fundusstack/module-sdk/host";
import type { IHostModuleState } from "../../../interfaces/IHostModuleState.ts";
import { isCustomerModuleSlug } from "../../../services/isCustomerModuleSlug.ts";
import type { IModuleWarning } from "../interfaces/IModuleWarning.ts";

/**
 * The warnings of the administration of modules, from what the host found
 * on this page and nothing else: every problem of its checks (a defective
 * module, a plugin for a version that is not offered, an extension point
 * for one plugin that several modules want), and every module that is
 * unavailable or that the host made defective without a check. A problem
 * names only the given modules and customer modules the host does not know
 * yet, and one with none of them is left out.
 * Nothing is sent to a service.
 *
 * @param problems The problems of the host's checks.
 * @param states How far the host got with each module the warnings may name.
 * @returns The warnings, the modules named by their registration.
 */
export function moduleWarningsOf(
  problems: readonly IPluginProblem[],
  states: readonly IHostModuleState[],
): IModuleWarning[] {
  const namesOf = (slugs: readonly string[]): string[] =>
    slugs.flatMap(
      (slug) =>
        states.find((state) => state.module.slug === slug)?.module.name ??
        // Just registered: the host has not loaded it yet, so only its slug is known.
        (isCustomerModuleSlug(slug) ? slug : []),
    );
  const shown = problems.filter((problem) => namesOf(problem.modules).length > 0);
  const fromChecks = shown.map((problem): IModuleWarning => ({
    key: `${problem.kind}:${problem.modules.join(",")}:${problem.extensionPoint?.id ?? ""}:${problem.extensionPoint?.version ?? ""}`,
    kind: problem.kind,
    modules: namesOf(problem.modules),
    ...(problem.extensionPoint === undefined ? {} : { extensionPoint: problem.extensionPoint.id }),
    reason: problem.reason,
  }));
  const checked = new Set(
    problems.filter(({ kind }) => kind === "module_defective").flatMap(({ modules }) => modules),
  );
  const fromStates = states
    .filter(
      ({ module, status }) =>
        status === "unavailable" || (status === "defective" && !checked.has(module.slug)),
    )
    .map(({ module, status, reason }): IModuleWarning => ({
      key: `${status}:${module.slug}`,
      kind: status === "unavailable" ? "module_unavailable" : "module_defective",
      modules: [module.name],
      reason: reason ?? "",
    }));
  return [...fromChecks, ...fromStates];
}
