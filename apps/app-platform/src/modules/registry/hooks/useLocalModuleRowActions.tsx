import type { ILocalModule } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Pause, Play, Trash2 } from "lucide-react";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { useChangeLocalModule } from "./useChangeLocalModule.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The menu of the user's local modules: switch one on or off, or remove it;
 * one change at a time, as the page loads again after each.
 *
 * @param modules The local modules.
 * @returns The function that lists the actions of a module.
 */
export function useLocalModuleRowActions(
  modules: readonly ILocalModule[],
): (module: ILocalModule) => readonly IRowAction[] {
  const t = useRegistryText();
  const change = useChangeLocalModule(modules);
  const onError = useWriteErrorToast();
  return ({ id, isEnabled = true }) => [
    {
      id: "switch",
      label: t.fixed(isEnabled ? "modulesSwitchOff" : "modulesSwitchOn"),
      icon: isEnabled ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />,
      isDisabled: change.isPending,
      onSelect: () => change.mutate({ kind: "switch", id, isEnabled: !isEnabled }, { onError }),
    },
    {
      id: "remove",
      label: t.fixed("localModulesRemove"),
      icon: <Trash2 aria-hidden="true" />,
      variant: "danger",
      isDisabled: change.isPending,
      onSelect: () => change.mutate({ kind: "remove", id }, { onError }),
    },
  ];
}
