import type { IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import { useActionFailed } from "./useActionFailed.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useRemoveCustomerModule } from "./useRemoveCustomerModule.ts";
import { useModuleRemoved } from "./useModuleRemoved.ts";

/**
 * The question before a customer module in the list is removed.
 *
 * @param ask Asks a question.
 * @returns What asks it about a module as read.
 */
export function useAskToRemoveModule(
  ask: IConfirmationState["ask"],
): (module: IVersionedCustomerModule) => void {
  const t = useRegistryText();
  const remove = useRemoveCustomerModule(useActionFailed());
  const handleRemoved = useModuleRemoved();
  return (module) => {
    const name = module.name ?? module.slug ?? "";
    ask({
      title: t("removeTitle", { name }),
      description: t.fixed("modulesRemoveDescription"),
      confirm: t.fixed("remove"),
      isDanger: true,
      run: () => remove.mutate(module, { onSuccess: () => handleRemoved(name) }),
    });
  };
}
