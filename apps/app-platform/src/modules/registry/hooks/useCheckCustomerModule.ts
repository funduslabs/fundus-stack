import { usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICheckModuleArgs } from "../interfaces/ICheckModuleArgs.ts";
import type { IModuleCheckState } from "../interfaces/IModuleCheckState.ts";
import { useInvalidateCustomerModules } from "./useInvalidateCustomerModules.ts";
import { useModuleCheckKey } from "./useModuleCheckKey.ts";

/**
 * Runs the host's checks of a switched-off customer module in this browser
 * (note "Module federation", Registration and Checks) and switches it on
 * (`PATCH status: active` with `If-Match`) only when it passed; a defective
 * module, or one that cannot be loaded, stays off. The result is kept for the
 * module's page (`useModuleCheckState`) and never sent to a service. It
 * outlives the component that started it, so a dialog may close meanwhile.
 *
 * @returns The function that checks a module and switches it on.
 */
export function useCheckCustomerModule(): (module: ICheckModuleArgs) => Promise<void> {
  const { checkModule } = useHost();
  const { client } = usePlatformClient();
  const queryClient = useQueryClient();
  const keyOf = useModuleCheckKey();
  const invalidate = useInvalidateCustomerModules();
  return async (module) => {
    const key = keyOf(module.id);
    const set = (state: IModuleCheckState): void => void queryClient.setQueryData(key, state);
    set({ isChecking: true });
    const check = await checkModule({ slug: module.slug, name: module.name });
    if (check.status !== "passed") {
      set({ isChecking: false, check, isSwitchedOn: false });
      return;
    }
    const switched = await client.customerModules.update(module.id, { etag: module.etag, status: "active" });
    set(
      switched.isOk
        ? { isChecking: false, check, isSwitchedOn: true }
        : { isChecking: false, check, isSwitchedOn: false, failure: switched.error },
    );
    await invalidate();
  };
}
