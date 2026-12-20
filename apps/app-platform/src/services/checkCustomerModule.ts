import { createPlatform, createPluginRegistry, SDK_VERSION } from "@fundusstack/module-sdk/host";
import { MODULE_TIMEOUT_MS } from "../constants/MODULE_TIMEOUT_MS.ts";
import type { ICheckedModule } from "../interfaces/ICheckedModule.ts";
import type { ICreateModuleHostArgs } from "../interfaces/ICreateModuleHostArgs.ts";
import type { IHostModuleState } from "../interfaces/IHostModuleState.ts";
import type { IModuleCheck } from "../interfaces/IModuleCheck.ts";
import { loadModule } from "./loadModule.ts";
import { moduleCheckEntryOf } from "./moduleCheckEntryOf.ts";
import { remoteNameOf } from "./remoteNameOf.ts";
import { versionOf } from "./versionOf.ts";

/**
 * Runs the host's checks of a customer module before it is switched on (note
 * "Module federation", Registration and Checks): loads its configuration from
 * the module proxy's path for checks, under a remote of its own, and registers
 * it in a registry of its own after the modules that are ready on the page, in
 * the order of the list, so that conflicts with them show as well. It changes
 * nothing on the page and sends nothing anywhere: no event bus, no report.
 *
 * @param input The arguments the page's modules were started with.
 * @param states The modules of the page as far as the host got with them.
 * @param module The registration of the module to check.
 * @returns What the checks found.
 */
export async function checkCustomerModule(
  input: ICreateModuleHostArgs,
  states: readonly IHostModuleState[],
  module: ICheckedModule,
): Promise<IModuleCheck> {
  // A remote of its own for every check, so the runtime never reuses a container it loaded before.
  const remote = `${remoteNameOf(module.slug)}__check_${crypto.randomUUID().replaceAll("-", "")}`;
  input.federation.registerRemotes([{ name: remote, entry: moduleCheckEntryOf(module.slug) }]);
  const timeoutMs = input.timeoutMs ?? MODULE_TIMEOUT_MS;
  const loaded = await loadModule(input.federation, { slug: module.slug, remote }, timeoutMs);
  if (!loaded.isOk) return { status: "unavailable", reason: loaded.error, problems: [] };
  const { session } = input;
  const registry = createPluginRegistry({
    platformVersion: SDK_VERSION,
    context: { principal: session.principal, tenant: session.tenant, permissions: session.permissions },
  });
  const others = states.filter((state) => state.module.slug !== module.slug);
  for (const state of others) {
    if (state.status !== "ready" || state.platform === undefined) continue;
    await registry.register({ ...state.module, module: state.configuration, platform: state.platform });
  }
  const platform = createPlatform({
    principal: session.principal,
    tenant: session.tenant,
    module: { slug: module.slug, name: module.name, version: versionOf(loaded.value) },
    permissions: input.permissions,
    language: session.language,
    toast: input.toast,
  });
  const position = Math.max(-1, ...others.map((state) => state.module.position)) + 1;
  const registered = await registry.register({ ...module, position, module: loaded.value, platform });
  if (!registered.isOk) return { status: "defective", reason: registered.error.reason, problems: [] };
  const problems = registry.problems().filter((problem) => problem.modules.includes(module.slug));
  return { status: "passed", problems };
}
