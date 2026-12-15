import { err, ok } from "@fundusstack/core";
import { PluginFailed } from "../components/PluginFailed.tsx";
import { PluginLoading } from "../components/PluginLoading.tsx";
import { PLATFORM_EXTENSION_POINTS } from "../constants/PLATFORM_EXTENSION_POINTS.ts";
import type { ICreatePluginRegistryArgs } from "../interfaces/ICreatePluginRegistryArgs.ts";
import type { IPluginProblem } from "../interfaces/IPluginProblem.ts";
import type { IPluginRegistry } from "../interfaces/IPluginRegistry.ts";
import { applyOwnerChecks } from "./applyOwnerChecks.ts";
import { checkModule } from "./checkModule.ts";
import { checkOwners } from "./checkOwners.ts";
import { createRegistryStore } from "./createRegistryStore.ts";
import { findProblems } from "./findProblems.ts";
import { reevaluateModules } from "./reevaluateModules.ts";
import { startListeners } from "./startListeners.ts";
import { toIsEnabledContext } from "./toIsEnabledContext.ts";
import { toRegisteredModule } from "./toRegisteredModule.ts";

/**
 * The registry of plugins of the host: it checks every module it loaded,
 * keeps the plugins of the modules that pass, checks each plugin against the
 * definition the owner of its extension point offers, hands them to
 * `usePlugin` (render `PluginRegistryProvider` with it) and runs `isEnabled`
 * again when the user changes. With the event bus, the listeners of every
 * registered module receive their events while it is enabled. Registration order is the `position` of a
 * module in the list of the platform, not the order in which modules finish
 * loading.
 * @param args The platform version, the user, the host's extension points, the fallbacks and the event bus.
 * @returns The registry.
 */
export function createPluginRegistry(args: ICreatePluginRegistryArgs): IPluginRegistry {
  const fallbacks = { Loading: PluginLoading, Failed: PluginFailed, ...args.fallbacks };
  const hostExtensionPoints = args.extensionPoints ?? PLATFORM_EXTENSION_POINTS;
  const store = createRegistryStore({ hostExtensionPoints, modules: [], defective: [] });
  let context = toIsEnabledContext(args.context);
  const refuse = (problem: IPluginProblem): IPluginProblem => {
    store.update({ ...store.get(), defective: [...store.get().defective, problem] });
    return problem;
  };
  return {
    async register(registration) {
      const { slug, name, position, module } = registration;
      const checkedFor = context;
      const checked = await checkModule({ module, slug, platformVersion: args.platformVersion, context });
      if (!checked.isOk)
        return err(
          refuse({
            kind: "module_defective",
            modules: [slug],
            reason: `${slug} is defective: ${checked.error}`,
          }),
        );
      const state = store.get();
      if (state.modules.some((registered) => registered.module.slug === slug)) {
        const reason = `the registration ${name} at position ${position} is refused: the slug ${slug} is already registered`;
        return err(refuse({ kind: "module_defective", modules: [slug], reason }));
      }
      const registered = toRegisteredModule({ checked: checked.value, registration, fallbacks });
      const next = {
        ...state,
        modules: [...state.modules, registered].toSorted((a, b) => a.position - b.position),
      };
      // The user changed while the module was checked: run isEnabled again for the new one.
      store.update(checkedFor === context ? next : reevaluateModules(next, context));
      store.update(applyOwnerChecks(store.get(), await checkOwners(store.get())));
      if (args.bus !== undefined) {
        startListeners({
          bus: args.bus,
          module: checked.value.module,
          platform: registration.platform,
          store,
        });
      }
      return ok(checked.value.module);
    },
    setContext(next) {
      context = toIsEnabledContext(next);
      store.update(reevaluateModules(store.get(), context));
    },
    problems: () => findProblems(store.get()),
    resolve: (extensionPoint) => store.resolve(extensionPoint),
    subscribe: (listener) => store.subscribe(listener),
  };
}
