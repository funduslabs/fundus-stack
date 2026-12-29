import type { IVersionedCustomerService } from "@fundusstack/platform-sdk";
import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import { useActionFailed } from "./useActionFailed.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useRemoveCustomerService } from "./useRemoveCustomerService.ts";
import { useRemoved } from "./useRemoved.ts";

/**
 * The question before a customer service in the list is removed.
 *
 * @param ask Asks a question.
 * @returns What asks it about a service as read.
 */
export function useAskToRemoveService(
  ask: IConfirmationState["ask"],
): (service: IVersionedCustomerService) => void {
  const t = useRegistryText();
  const remove = useRemoveCustomerService(useActionFailed());
  const handleRemoved = useRemoved();
  return (service) => {
    const name = service.name ?? service.slug ?? "";
    ask({
      title: t("removeTitle", { name }),
      description: t.fixed("removeDescription"),
      confirm: t.fixed("remove"),
      isDanger: true,
      run: () => remove.mutate(service, { onSuccess: () => handleRemoved(name) }),
    });
  };
}
