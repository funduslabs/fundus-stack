import { err, ok } from "@fundusstack/platform-sdk/core";
import { createPluginRegistry, SDK_VERSION } from "@fundusstack/module-sdk/host";
import type { ICreateModuleHostArgs } from "../interfaces/ICreateModuleHostArgs.ts";
import type { IModuleHost } from "../interfaces/IModuleHost.ts";
import { checkCustomerModule } from "./checkCustomerModule.ts";
import { createModuleStates } from "./createModuleStates.ts";
import { moduleEntryOf } from "./moduleEntryOf.ts";
import { remoteNameOf } from "./remoteNameOf.ts";
import { settleModule } from "./settleModule.ts";

/**
 * Loads the configuration of every module of the tenant in parallel
 * (note "Module federation", Loading at runtime): registers each remote at
 * the module proxy, loads its `./module`, checks it in the registry of
 * plugins (`module-sdk/host`) and registers its plugins in the order of the
 * list, so the winner of a conflict does not depend on which module loads
 * faster. A module that does not arrive within the time limit or fails to
 * load is unavailable, one that fails a check defective; neither stops the
 * host or another module.
 *
 * @param input The session, the modules and what their platform objects get.
 * @returns The modules of the page.
 */
export function createModuleHost(input: ICreateModuleHostArgs): IModuleHost {
  const { session, federation } = input;
  const registry = createPluginRegistry({
    platformVersion: SDK_VERSION,
    context: { principal: session.principal, tenant: session.tenant, permissions: session.permissions },
    bus: input.bus,
    ...(input.fallbacks === undefined ? {} : { fallbacks: input.fallbacks }),
  });
  const store = createModuleStates(input.modules);
  if (input.modules.length > 0) {
    federation.registerRemotes(
      input.modules.map((module) => ({ name: remoteNameOf(module.slug), entry: moduleEntryOf(module) })),
    );
  }
  const settled = Promise.all(
    input.modules.map((module) =>
      settleModule(input, registry, module)
        .then(ok)
        .catch((error: unknown) => err(`${module.slug} could not start: ${String(error)}`))
        .then((result) =>
          store.update(
            module.slug,
            result.isOk ? result.value : { status: "unavailable", reason: result.error },
          ),
        ),
    ),
  ).then(() => undefined);
  return {
    registry,
    states: store.states,
    subscribe: store.subscribe,
    settled,
    refuse: (slug, reason) => store.update(slug, { status: "defective", reason }),
    check: (module) => checkCustomerModule(input, store.states(), module),
  };
}
