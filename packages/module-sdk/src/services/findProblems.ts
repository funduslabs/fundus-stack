import type { IPluginProblem } from "../interfaces/IPluginProblem.ts";
import type { IRegisteredPlugin } from "../interfaces/IRegisteredPlugin.ts";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";
import { candidatesOf } from "./candidatesOf.ts";
import { offeredExtensionPoints } from "./offeredExtensionPoints.ts";

/** The extension points offered now, by id, then by version. */
type IOffered = ReturnType<typeof offeredExtensionPoints>;

/**
 * Every current problem of the registry: the defective modules; every
 * enabled plugin of an enabled module for a version of an extension point
 * its owner does not offer, or that does not fit the owner's definition (a
 * plugin for an extension point nobody offers is ignored without a warning);
 * and every extension point for exactly one plugin that has several.
 * @param state The registry.
 * @returns The problems.
 */
export function findProblems(state: IRegistryState): readonly IPluginProblem[] {
  const offered = offeredExtensionPoints(state);
  const ignored = state.modules
    .filter(({ isEnabled }) => isEnabled)
    .flatMap(({ module, plugins }) =>
      plugins.flatMap((registered): IPluginProblem[] => {
        const reason = ignoredReason(registered, offered);
        if (!registered.isEnabled || reason === undefined) return [];
        const { id, version } = registered.plugin.extensionPoint;
        return [
          {
            kind: "plugin_ignored",
            modules: [module.slug],
            extensionPoint: { id, version },
            reason: `${module.slug}: ${reason}`,
          },
        ];
      }),
    );
  const conflicts = [...offered.values()]
    .flatMap((versions) => [...versions.values()])
    .filter(({ isMultiple }) => !isMultiple)
    .flatMap(({ id, version }): IPluginProblem[] => {
      const candidates = candidatesOf(state, { id, version });
      if (candidates.length < 2) return [];
      const [used, ...unused] = candidates.map(
        ({ module, plugin }) =>
          `plugin ${plugin.resolved.key.split(":").at(-1) ?? ""} of ${module.module.slug}`,
      );
      const modules = [...new Set(candidates.map(({ module }) => module.module.slug))];
      const reason = `${id} takes one plugin: ${used ?? ""} is used, ${unused.join(" and ")} ${unused.length === 1 ? "is" : "are"} not`;
      return [{ kind: "first_plugin_used", modules, extensionPoint: { id, version }, reason }];
    });
  return [...state.defective, ...ignored, ...conflicts];
}

/** Why a plugin of an offered extension point is ignored; `undefined` if it is not, or nobody offers its id. */
function ignoredReason({ plugin, owner }: IRegisteredPlugin, offered: IOffered): string | undefined {
  const { id, version } = plugin.extensionPoint;
  const versions = offered.get(id);
  if (versions === undefined) return undefined;
  if (!versions.has(version)) return `a plugin for version ${version} of ${id}, which is not offered`;
  return owner?.isOk === false ? owner.error : undefined;
}
