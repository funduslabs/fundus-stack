import type { IUpdateCustomerModuleArgs, IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { IModuleSaveHandlers } from "../interfaces/IModuleSaveHandlers.ts";
import type { IModuleSaves } from "../interfaces/IModuleSaves.ts";
import { checkArgsOf } from "../services/checkArgsOf.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";
import { useCheckCustomerModule } from "./useCheckCustomerModule.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useUpdateCustomerModule } from "./useUpdateCustomerModule.ts";

/**
 * Saves the changed settings of a customer module with the `etag` it was
 * read with.
 *
 * @param module The module as read.
 * @param changes What differs from it.
 * @param handlers What is told of the saved changes, and what shows a refusal.
 * @returns What saves them.
 */
export function useModuleSaves(
  module: IVersionedCustomerModule,
  changes: Omit<IUpdateCustomerModuleArgs, "etag">,
  handlers: IModuleSaveHandlers,
): IModuleSaves {
  const t = useRegistryText();
  const navigate = useNavigate();
  const update = useUpdateCustomerModule();
  const checkAndSwitchOn = useCheckCustomerModule();
  const versioned = { etag: module.etag, ...changes };
  const { onSaved, onRefused } = handlers;
  return {
    isPending: update.isPending,
    saveDetails: () =>
      update.mutate(
        { id: module.id, changes: versioned },
        {
          onSuccess: () => {
            toast(t.fixed("saved"), { variant: "success" });
            onSaved();
          },
          onError: onRefused,
        },
      ),
    // A new URL switches the module off until the checks of what it serves now have passed.
    saveUrl: () =>
      update.mutate(
        { id: module.id, changes: { ...versioned, status: "disabled" } },
        {
          onSuccess: (saved) => {
            void checkAndSwitchOn(checkArgsOf(saved));
            onSaved();
            // Its page shows the checks; the form may have been opened in the list.
            void navigate({ to: customerModulePathOf(saved.id) });
          },
          onError: onRefused,
        },
      ),
  };
}
