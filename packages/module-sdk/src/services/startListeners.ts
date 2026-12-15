import type { IStartListenersArgs } from "../interfaces/IStartListenersArgs.ts";

/**
 * Lets the listeners of a registered module receive their events on the
 * bus. An event is skipped while the module is not enabled for the user or
 * has become defective; the handler is loaded on the first event it gets.
 * @param args The bus, the module, its platform object and the registry.
 */
export function startListeners({ bus, module, platform, store }: IStartListenersArgs): void {
  const isActive = () =>
    store.get().modules.some((registered) => registered.module.slug === module.slug && registered.isEnabled);
  for (const listener of module.listeners ?? []) bus.listen({ listener, platform, isActive });
}
