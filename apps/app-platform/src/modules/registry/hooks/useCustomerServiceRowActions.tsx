import type { ICustomerService } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import { useAskToRemoveService } from "./useAskToRemoveService.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useSwitchCustomerService } from "./useSwitchCustomerService.ts";

/**
 * The menu of the rows of the customer services: edit, enable or disable and
 * remove, as on the service's page; in a demo only remove.
 *
 * @param onEdit Opens the settings of a service.
 * @returns The menu and the question before removing.
 */
export function useCustomerServiceRowActions(
  onEdit: (service: ICustomerService) => void,
): IRowActions<ICustomerService> {
  const t = useRegistryText();
  const { client } = usePlatformClient();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectCustomerServices);
  const { confirmation, ask, close } = useConfirmation();
  const switchService = useSwitchCustomerService();
  const askToRemove = useAskToRemoveService(ask);
  const readCurrent = useReadCurrent(({ id }: ICustomerService) =>
    client.customerServices.get(id).then(valueOrThrow),
  );
  const editActionOf = (row: ICustomerService): IRowAction => ({
    id: "edit",
    label: t.fixed("edit"),
    icon: <Pencil aria-hidden="true" />,
    onSelect: () => onEdit(row),
  });
  function toggleActionOf(row: ICustomerService): IRowAction {
    const isActive = row.status !== "disabled";
    return {
      id: "toggle",
      label: t.fixed(isActive ? "disable" : "enable"),
      icon: isActive ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />,
      onSelect: () => readCurrent(row, (current) => switchService(current, !isActive)),
    };
  }
  const getRowActions = (row: ICustomerService): readonly IRowAction[] => [
    ...(isOff ? [] : [editActionOf(row), toggleActionOf(row)]),
    {
      id: "remove",
      label: t.fixed("remove"),
      icon: <Trash2 aria-hidden="true" />,
      variant: "danger",
      onSelect: () => readCurrent(row, askToRemove),
    },
  ];
  return { getRowActions, confirmation, close };
}
