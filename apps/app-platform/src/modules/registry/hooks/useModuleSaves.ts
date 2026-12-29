import type { IUpdateCustomerModuleArgs, IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import type { IModuleSaves } from "../interfaces/IModuleSaves.ts";
import { checkArgsOf } from "../services/checkArgsOf.ts";
import { useCheckCustomerModule } from "./useCheckCustomerModule.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useUpdateCustomerModule } from "./useUpdateCustomerModule.ts";

/**
 * Saves the changed settings of a customer module with the `etag` it was
 * read with.
 *
 * @param module The module as read.
 * @param changes What differs from it.
 * @param refuse Shows why the platform refused the changes.
 * @returns What saves them.
 */
export function useModuleSaves(
  module: IVersionedCustomerModule,
  changes: Omit<IUpdateCustomerModuleArgs, "etag">,
  refuse: (error: Error) => void,
): IModuleSaves {
  const t = useRegistryText();
  const update = useUpdateCustomerModule();
  const checkAndSwitchOn = useCheckCustomerModule();
  const versioned = { etag: module.etag, ...changes };
  return {
    isPending: update.isPending,
    saveDetails: () =>
      update.mutateAsync({ id: module.id, changes: versioned }).then(
        () => {
          toast(t.fixed("saved"), { variant: "success" });
          return true;
        },
        (error: Error) => {
          refuse(error);
          return false;
        },
      ),
    // A new URL switches the module off until the checks of what it serves now have passed.
    saveUrl: () =>
      update.mutate(
        { id: module.id, changes: { ...versioned, status: "disabled" } },
        { onSuccess: (saved) => void checkAndSwitchOn(checkArgsOf(saved)), onError: refuse },
      ),
  };
}
