import type { IVersionedCustomerService } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { useActionFailed } from "./useActionFailed.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useUpdateCustomerService } from "./useUpdateCustomerService.ts";

/**
 * Enables or disables a service of the list and says so in a toast.
 *
 * @returns The function that switches a service as read; `shouldBeOn` is its new state.
 */
export function useSwitchCustomerService(): (
  service: IVersionedCustomerService,
  shouldBeOn: boolean,
) => void {
  const t = useRegistryText();
  const update = useUpdateCustomerService();
  const onError = useActionFailed();
  return (service, shouldBeOn) => {
    const { id, etag, name = service.slug ?? "" } = service;
    const onSuccess = (): void => void toast(t(shouldBeOn ? "enabled" : "disabled", { name }));
    update.mutate(
      { id, changes: { etag, status: shouldBeOn ? "active" : "disabled" } },
      { onSuccess, onError },
    );
  };
}
