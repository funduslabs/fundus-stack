import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Pause, Play, Trash2 } from "lucide-react";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import { MANAGE_SERVICE_ACCOUNTS } from "../constants/MANAGE_SERVICE_ACCOUNTS.ts";
import { serviceAccountStatus } from "../services/serviceAccountStatus.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useServiceAccountQuestion } from "./useServiceAccountQuestion.ts";
import { useUpdateServiceAccount } from "./useUpdateServiceAccount.ts";

/**
 * The menu of the rows of the service accounts: suspend or reactivate and
 * delete, as on the account's page. An expired account can only be deleted.
 *
 * @returns The menu and the question before an action.
 */
export function useServiceAccountRowActions(): IRowActions<IServiceAccount> {
  const t = useDirectoryText();
  const { client } = usePlatformClient();
  const canManage = useHolds(MANAGE_SERVICE_ACCOUNTS);
  const { confirmation, ask, close } = useConfirmation();
  const update = useUpdateServiceAccount();
  const askFor = useServiceAccountQuestion(ask);
  const readCurrent = useReadCurrent(({ id }: IServiceAccount) =>
    client.serviceAccounts.get(id).then(valueOrThrow),
  );
  function getRowActions(account: IServiceAccount): readonly IRowAction[] {
    const reactivate: IRowAction = {
      id: "reactivate",
      label: t.fixed("serviceAccountsDetailReactivate"),
      icon: <Play aria-hidden="true" />,
      onSelect: () =>
        readCurrent(account, (current) =>
          update.mutate({ serviceAccount: current, changes: { status: "active" } }),
        ),
    };
    const suspend: IRowAction = {
      id: "suspend",
      label: t.fixed("serviceAccountsDetailSuspend"),
      icon: <Pause aria-hidden="true" />,
      onSelect: () => readCurrent(account, (current) => askFor("suspend", current)),
    };
    const status = { active: [suspend], suspended: [reactivate], expired: [] };
    return [
      ...status[serviceAccountStatus(account)],
      {
        id: "delete",
        label: t.fixed("serviceAccountsDetailDelete"),
        icon: <Trash2 aria-hidden="true" />,
        variant: "danger",
        onSelect: () => readCurrent(account, (current) => askFor("delete", current)),
      },
    ];
  }
  return { getRowActions: canManage ? getRowActions : undefined, confirmation, close };
}
