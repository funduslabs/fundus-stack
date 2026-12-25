import { type IUsePluginResult, platformTours, usePlugin } from "@fundusstack/module-sdk";
import { usePlatformRuntime } from "@fundusstack/module-sdk/host";
import { useOpenModules } from "./useOpenModules.ts";

/**
 * The tours the host may offer: the enabled plugins of `platform.tours` of
 * the modules the user can open, while the demo mode is active. For every
 * other tenant, and while the mode is unknown, there are none.
 *
 * @returns The plugins, in their order.
 */
export function useModuleTours(): IUsePluginResult<typeof platformTours> {
  const { demoMode } = usePlatformRuntime();
  const open = useOpenModules();
  const tours = usePlugin(platformTours);
  if (demoMode.status !== "active") return [];
  return tours.filter(({ module }) => open.some(({ slug }) => slug === module.slug));
}
