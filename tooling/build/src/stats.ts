import type { Rspack } from "@rsbuild/core";

type StatsModule = Rspack.StatsModule;

/** The resource paths of every module in a build, nested modules included. */
export function buildModuleResources(stats: Rspack.Stats | Rspack.MultiStats): string[] {
  const builds = "stats" in stats ? stats.stats : [stats];
  const resources: string[] = [];
  const collect = (modules: StatsModule[] | undefined) => {
    for (const module of modules ?? []) {
      if (module.nameForCondition) resources.push(module.nameForCondition);
      collect(module.modules);
    }
  };
  for (const build of builds) {
    collect(build.toJson({ all: false, modules: true, nestedModules: true }).modules);
  }
  return resources;
}
