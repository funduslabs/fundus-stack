import type { ICustomerService } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type IRowAction, toast } from "@fundusstack/module-sdk/components";
import { Pause, Play, Trash2 } from "lucide-react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import { useActionFailed } from "./useActionFailed.ts";
import { useAskToRemoveService } from "./useAskToRemoveService.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useUpdateCustomerService } from "./useUpdateCustomerService.ts";

/**
 * The menu of the rows of the customer services: enable or disable and
 * remove, as on the service's page; in a demo only remove.
 *
 * @returns The menu and the question before removing.
 */
export function useCustomerServiceRowActions(): IRowActions<ICustomerService> {
  const t = useRegistryText();
  const { client } = usePlatformClient();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectCustomerServices);
  const { confirmation, ask, close } = useConfirmation();
  const onError = useActionFailed();
  const update = useUpdateCustomerService();
  const askToRemove = useAskToRemoveService(ask);
  const readCurrent = useReadCurrent(({ id }: ICustomerService) =>
    client.customerServices.get(id).then(valueOrThrow),
  );
  function toggleActionOf(row: ICustomerService, name: string): IRowAction {
    const isActive = row.status !== "disabled";
    const status = isActive ? "disabled" : "active";
    const onSuccess = (): void => void toast(t(isActive ? "disabled" : "enabled", { name }));
    return {
      id: "toggle",
      label: t.fixed(isActive ? "disable" : "enable"),
      icon: isActive ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />,
      onSelect: () =>
        readCurrent(row, ({ id, etag }) =>
          update.mutate({ id, changes: { etag, status } }, { onSuccess, onError }),
        ),
    };
  }
  function getRowActions(row: ICustomerService): readonly IRowAction[] {
    const name = row.name ?? row.slug ?? "";
    return [
      ...(isOff ? [] : [toggleActionOf(row, name)]),
      {
        id: "remove",
        label: t.fixed("remove"),
        icon: <Trash2 aria-hidden="true" />,
        variant: "danger",
        onSelect: () => readCurrent(row, askToRemove),
      },
    ];
  }
  return { getRowActions, confirmation, close };
}
