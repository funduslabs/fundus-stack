import { Button, toast } from "@fundusstack/module-sdk/components";
import { Pause, Play } from "lucide-react";
import type { JSX } from "react";
import { useActionFailed } from "../hooks/useActionFailed.ts";
import { useCheckCustomerModule } from "../hooks/useCheckCustomerModule.ts";
import { useModuleCheckState } from "../hooks/useModuleCheckState.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { useUpdateCustomerModule } from "../hooks/useUpdateCustomerModule.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import { checkArgsOf } from "../services/checkArgsOf.ts";

/**
 * Switches an active customer module off, so it is not in the module list
 * and not served, or runs the checks of an off one in this browser and
 * switches it on once it passed; both from the next page load.
 *
 * @param props The module as read.
 * @returns The button.
 */
export function ToggleCustomerModuleButton({ module }: ICustomerModuleProps): JSX.Element {
  const t = useRegistryText();
  const update = useUpdateCustomerModule();
  const checkAndSwitchOn = useCheckCustomerModule();
  const checking = useModuleCheckState(module.id)?.isChecking === true;
  const handleFailed = useActionFailed();
  const isActive = module.status !== "disabled";
  const name = module.name ?? module.slug ?? "";
  const handleClick = (): void => {
    if (!isActive) {
      void checkAndSwitchOn(checkArgsOf(module));
      return;
    }
    update.mutate(
      { id: module.id, changes: { etag: module.etag, status: "disabled" } },
      { onSuccess: () => toast(t("modulesSwitchedOff", { name })), onError: handleFailed },
    );
  };
  return (
    <Button isLoading={update.isPending || checking} onClick={handleClick}>
      {isActive ? <Pause aria-hidden /> : <Play aria-hidden />}
      {t.fixed(isActive ? "modulesSwitchOff" : "modulesSwitchOn")}
    </Button>
  );
}
