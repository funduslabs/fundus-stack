import { Button, toast } from "@fundusstack/module-sdk/components";
import { Pause, Play } from "lucide-react";
import type { JSX } from "react";
import { useActionFailed } from "../hooks/useActionFailed.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { useUpdateCustomerService } from "../hooks/useUpdateCustomerService.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";

/**
 * Disables an active customer service, so the proxy forwards no call to
 * it, or enables a disabled one.
 *
 * @param props The service as read.
 * @returns The button.
 */
export function ToggleCustomerServiceButton({ service }: ICustomerServiceProps): JSX.Element {
  const t = useRegistryText();
  const update = useUpdateCustomerService();
  const handleFailed = useActionFailed();
  const isActive = service.status !== "disabled";
  const name = service.name ?? service.slug ?? "";
  const handleClick = (): void =>
    update.mutate(
      { id: service.id, changes: { etag: service.etag, status: isActive ? "disabled" : "active" } },
      { onSuccess: () => toast(t(isActive ? "disabled" : "enabled", { name })), onError: handleFailed },
    );
  return (
    <Button isLoading={update.isPending} onClick={handleClick}>
      {isActive ? <Pause aria-hidden /> : <Play aria-hidden />}
      {t.fixed(isActive ? "disable" : "enable")}
    </Button>
  );
}
