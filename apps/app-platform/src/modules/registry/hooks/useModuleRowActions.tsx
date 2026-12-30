import type { ICustomerModule } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import type { IModuleRow } from "../interfaces/IModuleRow.ts";
import { useAskToRemoveModule } from "./useAskToRemoveModule.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useSwitchCustomerModule } from "./useSwitchCustomerModule.ts";

/**
 * The menu of the rows of the modules: customer modules can be edited, switched on
 * or off and removed, as on the module's page; in a demo only removed.
 * Switching on opens that page, which shows the check it runs first.
 *
 * @param onEdit Opens the settings of a module.
 * @returns The menu and the question before removing.
 */
export function useModuleRowActions(onEdit: (module: ICustomerModule) => void): IRowActions<IModuleRow> {
  const t = useRegistryText();
  const { client } = usePlatformClient();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addCustomerModules);
  const { confirmation, ask, close } = useConfirmation();
  const askToRemove = useAskToRemoveModule(ask);
  const switchModule = useSwitchCustomerModule();
  const readCurrent = useReadCurrent(({ id }: ICustomerModule) =>
    client.customerModules.get(id).then(valueOrThrow),
  );
  const editActionOf = (module: ICustomerModule): IRowAction => ({
    id: "edit",
    label: t.fixed("edit"),
    icon: <Pencil aria-hidden="true" />,
    onSelect: () => onEdit(module),
  });
  function toggleActionOf(module: ICustomerModule): IRowAction {
    const isActive = module.status !== "disabled";
    return {
      id: "toggle",
      label: t.fixed(isActive ? "modulesSwitchOff" : "modulesSwitchOn"),
      icon: isActive ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />,
      onSelect: () => readCurrent(module, (current) => switchModule(current, !isActive)),
    };
  }
  function getRowActions({ customerModule: module }: IModuleRow): readonly IRowAction[] {
    if (module === undefined) return [];
    return [
      ...(isOff ? [] : [editActionOf(module), toggleActionOf(module)]),
      {
        id: "remove",
        label: t.fixed("remove"),
        icon: <Trash2 aria-hidden="true" />,
        variant: "danger",
        onSelect: () => readCurrent(module, askToRemove),
      },
    ];
  }
  return { getRowActions, confirmation, close };
}
