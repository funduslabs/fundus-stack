import { useServiceAccount } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { MANAGE_SERVICE_ACCOUNTS } from "../constants/MANAGE_SERVICE_ACCOUNTS.ts";
import { useServiceAccountActions } from "../hooks/useServiceAccountActions.ts";
import type { ILoadedServiceAccountActionsProps } from "../interfaces/ILoadedServiceAccountActionsProps.ts";
import type { IPrincipalDrawerActionsProps } from "../interfaces/IPrincipalDrawerActionsProps.ts";
import { serviceAccountStatus } from "../services/serviceAccountStatus.ts";
import { ServiceAccountActions } from "./ServiceAccountActions.tsx";
import { ServiceAccountConfirmDialog } from "./ServiceAccountConfirmDialog.tsx";

/**
 * The actions of a service account in the drawer, for those whom its page offers them too.
 *
 * @param props The id of the service account and what happens once it is deleted.
 * @returns The buttons, or nothing.
 */
export function ServiceAccountDrawerActions({
  id,
  onDeleted,
}: IPrincipalDrawerActionsProps): JSX.Element | null {
  const canManage = useHolds(MANAGE_SERVICE_ACCOUNTS);
  const { data } = useServiceAccount(id);
  if (!canManage || data === undefined) return null;
  return <LoadedActions serviceAccount={data} onDeleted={onDeleted} />;
}

/** The actions once the account is read, with the question before suspending or deleting. */
function LoadedActions({ serviceAccount, onDeleted }: ILoadedServiceAccountActionsProps): JSX.Element {
  const actions = useServiceAccountActions(serviceAccount, onDeleted);
  return (
    <>
      <ServiceAccountActions status={serviceAccountStatus(serviceAccount)} actions={actions} />
      <ServiceAccountConfirmDialog serviceAccount={serviceAccount} actions={actions} />
    </>
  );
}
