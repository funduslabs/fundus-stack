import { Button } from "@fundusstack/module-sdk/components";
import { Pause, Play, Trash2 } from "lucide-react";
import type { JSX } from "react";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { useChangeLocalModule } from "../hooks/useChangeLocalModule.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ILocalModuleActionsProps } from "../interfaces/ILocalModuleActionsProps.ts";

/**
 * Switches a local module on or off, or removes it; the page loads again
 * after each.
 *
 * @param props The module of the row.
 * @returns The buttons.
 */
export function LocalModuleActions({ module }: ILocalModuleActionsProps): JSX.Element {
  const t = useRegistryText();
  const change = useChangeLocalModule([module]);
  const showError = useWriteErrorToast();
  const isEnabled = module.isEnabled !== false;
  const slug = module.slug ?? "";
  return (
    <div className="flex justify-end gap-2">
      <Button
        size="sm"
        aria-label={t(isEnabled ? "localModulesSwitchOffNamed" : "localModulesSwitchOnNamed", { slug })}
        isLoading={change.isPending && change.variables.kind === "switch"}
        onClick={() =>
          change.mutate({ kind: "switch", id: module.id, isEnabled: !isEnabled }, { onError: showError })
        }
      >
        {isEnabled ? <Pause aria-hidden /> : <Play aria-hidden />}
        {t(isEnabled ? "modulesSwitchOff" : "modulesSwitchOn")}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        aria-label={t("localModulesRemoveNamed", { slug })}
        isLoading={change.isPending && change.variables.kind === "remove"}
        onClick={() => change.mutate({ kind: "remove", id: module.id }, { onError: showError })}
      >
        <Trash2 aria-hidden />
        {t("localModulesRemove")}
      </Button>
    </div>
  );
}
