import type { RsbuildPluginAPI, Rspack } from "@rsbuild/core";
import { MODULE_ENTRY_FILE } from "../constants/MODULE_ENTRY_FILE.ts";
import { MODULE_STATS_FILE } from "../constants/MODULE_STATS_FILE.ts";
import type { IBuildRecord } from "../interfaces/IBuildRecord.ts";

/** The name the preset taps Rspack hooks with. */
const NAME = "fundus:module";

/**
 * Adds an Rspack plugin that drops the statistics file of Module Federation
 * and records the files without a content hash and the modules in the
 * emitted chunks, for the checks after the build.
 * @param api The API of the preset's Rsbuild plugin.
 * @param record Receives what the build emitted.
 */
export function recordBuild(api: RsbuildPluginAPI, record: IBuildRecord): void {
  api.modifyRspackConfig((rspackConfig) => {
    const plugin: Rspack.RspackPluginInstance = {
      apply(compiler) {
        compiler.hooks.thisCompilation.tap(NAME, (compilation) => {
          const stage = compiler.rspack.Compilation.PROCESS_ASSETS_STAGE_REPORT;
          compilation.hooks.processAssets.tap({ name: NAME, stage }, () => recordAssets(compilation, record));
        });
        compiler.hooks.afterEmit.tap(NAME, (compilation) => {
          for (const chunk of compilation.chunks) {
            for (const module of compilation.chunkGraph.getChunkModules(chunk)) addResources(module, record);
          }
        });
      },
    };
    rspackConfig.plugins = [...(rspackConfig.plugins ?? []), plugin];
  });
}

/** Drops the statistics and records every file but the entry without a content hash. */
function recordAssets(compilation: Rspack.Compilation, record: IBuildRecord): void {
  if (compilation.getAsset(MODULE_STATS_FILE) !== undefined) compilation.deleteAsset(MODULE_STATS_FILE);
  const assets = compilation.getAssets();
  const hashed = new Set(
    assets.filter(({ info }) => [info.contenthash ?? []].flat().length > 0).map(({ name }) => name),
  );
  for (const { name } of assets) {
    // A source map carries the hash of the file it maps.
    const isHashed = hashed.has(name) || (name.endsWith(".map") && hashed.has(name.slice(0, -4)));
    if (!isHashed && name !== MODULE_ENTRY_FILE) record.unhashed.add(name);
  }
}

/** Records the resource of a module and of the modules concatenated into it. */
function addResources(module: unknown, record: IBuildRecord): void {
  if (typeof module !== "object" || module === null) return;
  const resource: unknown = Reflect.get(module, "resource");
  if (typeof resource === "string") record.resources.add(resource.split("?")[0] ?? resource);
  const modules: unknown = Reflect.get(module, "modules");
  if (Array.isArray(modules)) for (const inner of modules) addResources(inner, record);
}
