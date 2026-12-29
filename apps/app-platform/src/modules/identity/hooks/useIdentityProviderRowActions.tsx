import type { IIdentityProvider, IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import type { IIdentityProviderRowActions } from "../interfaces/IIdentityProviderRowActions.ts";
import { useAskToDeleteProvider } from "./useAskToDeleteProvider.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";
import { useReadIdentityProvider } from "./useReadIdentityProvider.ts";
import { useSetIdentityProviderStatus } from "./useSetIdentityProviderStatus.ts";

/**
 * The menu of the rows of the identity providers: edit, enable or disable
 * and delete, as on the provider's page; in a demo only delete.
 *
 * @returns The menu, the question before deleting and the provider being edited.
 */
export function useIdentityProviderRowActions(): IIdentityProviderRowActions {
  const t = useIdentityProvidersText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectIdentityProviders);
  const { confirmation, ask, close } = useConfirmation();
  const [editing, setEditing] = useState<IVersionedIdentityProvider>();
  const setStatus = useSetIdentityProviderStatus();
  const askToDelete = useAskToDeleteProvider(ask);
  const readCurrent = useReadIdentityProvider();
  function changesOf(row: IIdentityProvider): readonly IRowAction[] {
    const isActive = row.status === "active";
    const status = isActive ? "disabled" : "active";
    return [
      {
        id: "edit",
        label: t.fixed("detailEdit"),
        icon: <Pencil aria-hidden="true" />,
        onSelect: () => readCurrent(row, setEditing),
      },
      {
        id: "toggle",
        label: t.fixed(isActive ? "detailDisable" : "detailEnable"),
        icon: isActive ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />,
        onSelect: () => readCurrent(row, (provider) => setStatus.mutate({ provider, status })),
      },
    ];
  }
  const getRowActions = (row: IIdentityProvider): readonly IRowAction[] => [
    ...(isOff ? [] : changesOf(row)),
    {
      id: "delete",
      label: t.fixed("detailDelete"),
      icon: <Trash2 aria-hidden="true" />,
      variant: "danger",
      onSelect: () => readCurrent(row, askToDelete),
    },
  ];
  return { getRowActions, confirmation, close, editing, stopEditing: () => setEditing(undefined) };
}
