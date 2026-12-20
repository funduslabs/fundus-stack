import { createPlatform, type IPluginRegistry } from "@fundusstack/module-sdk/host";
import { MODULE_TIMEOUT_MS } from "../constants/MODULE_TIMEOUT_MS.ts";
import type { ICreateModuleHostArgs } from "../interfaces/ICreateModuleHostArgs.ts";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import type { IHostModuleState } from "../interfaces/IHostModuleState.ts";
import { loadModule } from "./loadModule.ts";
import { versionOf } from "./versionOf.ts";

/**
 * Loads one module and registers its plugins.
 *
 * @param input The arguments of `createModuleHost`.
 * @param registry The registry of plugins.
 * @param module The module.
 * @returns What its state becomes.
 */
export async function settleModule(
  input: ICreateModuleHostArgs,
  registry: IPluginRegistry,
  module: IHostModule,
): Promise<Omit<IHostModuleState, "module">> {
  const { session, federation } = input;
  const loaded = await loadModule(federation, { slug: module.slug }, input.timeoutMs ?? MODULE_TIMEOUT_MS);
  if (!loaded.isOk) return { status: "unavailable", reason: loaded.error };
  const platform = createPlatform({
    principal: session.principal,
    tenant: session.tenant,
    module: { slug: module.slug, name: module.name, version: versionOf(loaded.value) },
    permissions: input.permissions,
    language: session.language,
    toast: input.toast,
  });
  const registered = await registry.register({ ...module, module: loaded.value, platform });
  if (!registered.isOk) return { status: "defective", reason: registered.error.reason };
  return { status: "ready", platform, configuration: loaded.value };
}
