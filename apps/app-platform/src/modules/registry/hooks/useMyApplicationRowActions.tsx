import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Ban } from "lucide-react";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useRevokeMyApplication } from "./useRevokeMyApplication.ts";

/**
 * The menu of the user's applications: it revokes what the user allowed one.
 *
 * @returns The menu and the question before revoking.
 */
export function useMyApplicationRowActions(): IRowActions<IAuthorizedApplication> {
  const t = useRegistryText();
  const { confirmation, ask, close } = useConfirmation();
  const revoke = useRevokeMyApplication();
  function askFor(row: IAuthorizedApplication): void {
    const application = row.attributes.name;
    ask({
      title: t("myApplicationsConfirmTitle", { application }),
      description: t("myApplicationsConfirmDescription", { application }),
      confirm: t.fixed("myApplicationsRevoke"),
      isDanger: true,
      run: () => revoke.mutate(row),
    });
  }
  const getRowActions = (row: IAuthorizedApplication): readonly IRowAction[] => [
    {
      id: "revoke",
      label: t.fixed("myApplicationsRevoke"),
      icon: <Ban aria-hidden="true" />,
      variant: "danger",
      isDisabled: revoke.isPending,
      onSelect: () => askFor(row),
    },
  ];
  return { getRowActions, confirmation, close };
}
