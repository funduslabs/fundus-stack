import type { IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { checkArgsOf } from "../services/checkArgsOf.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";
import { useActionFailed } from "./useActionFailed.ts";
import { useCheckCustomerModule } from "./useCheckCustomerModule.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useUpdateCustomerModule } from "./useUpdateCustomerModule.ts";

/**
 * Switches a module of the list on or off. Switching on opens the module's
 * page, which shows the check that runs first.
 *
 * @returns The function that switches a module as read; `shouldBeOn` is its new state.
 */
export function useSwitchCustomerModule(): (module: IVersionedCustomerModule, shouldBeOn: boolean) => void {
  const t = useRegistryText();
  const navigate = useNavigate();
  const update = useUpdateCustomerModule();
  const checkAndSwitchOn = useCheckCustomerModule();
  const onError = useActionFailed();
  return (module, shouldBeOn) => {
    const { id, etag, name = module.slug ?? "" } = module;
    if (shouldBeOn) {
      void checkAndSwitchOn(checkArgsOf(module));
      void navigate({ to: customerModulePathOf(id) });
      return;
    }
    const onSuccess = (): void => void toast(t("modulesSwitchedOff", { name }));
    update.mutate({ id, changes: { etag, status: "disabled" } }, { onSuccess, onError });
  };
}
