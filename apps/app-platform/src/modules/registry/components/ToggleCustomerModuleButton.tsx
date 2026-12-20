import { Button, toast } from "@fundusstack/ui";
import { Pause, Play } from "lucide-react";
import type { JSX } from "react";
import { useActionFailed } from "../hooks/useActionFailed.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { useUpdateCustomerModule } from "../hooks/useUpdateCustomerModule.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";

/**
 * Switches an active customer module off, so it is not in the module list
 * and not served, or switches an off one on, from the next page load.
 *
 * @param props The module as read.
 * @returns The button.
 */
export function ToggleCustomerModuleButton({ module }: ICustomerModuleProps): JSX.Element {
  const t = useRegistryText();
  const update = useUpdateCustomerModule();
  const handleFailed = useActionFailed();
  const isActive = module.status !== "disabled";
  const name = module.name ?? module.slug ?? "";
  const handleClick = (): void =>
    update.mutate(
      { id: module.id, changes: { etag: module.etag, status: isActive ? "disabled" : "active" } },
      {
        onSuccess: () => toast(t(isActive ? "modulesSwitchedOff" : "modulesSwitchedOn", { name })),
        onError: handleFailed,
      },
    );
  return (
    <Button isLoading={update.isPending} onClick={handleClick}>
      {isActive ? <Pause aria-hidden /> : <Play aria-hidden />}
      {t(isActive ? "modulesSwitchOff" : "modulesSwitchOn")}
    </Button>
  );
}
