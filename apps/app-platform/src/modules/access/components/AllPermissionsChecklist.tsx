import { Spinner } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useAllPermissions } from "../../../hooks/useAllPermissions.ts";
import type { IAllPermissionsChecklistProps } from "../interfaces/IAllPermissionsChecklistProps.ts";
import { PermissionChecklist } from "./PermissionChecklist.tsx";

/**
 * Every permission of the organisation as checkboxes, once they are read.
 *
 * @param props The choice, what is locked and whether every checkbox is.
 * @returns The checklist, or its loading or read error.
 */
export function AllPermissionsChecklist(props: IAllPermissionsChecklistProps): JSX.Element {
  const { i18n } = useHost();
  const permissions = useAllPermissions();
  function handleRetry(): void {
    void permissions.refetch();
  }
  if (permissions.isError) return <InlineReadError error={permissions.error} onRetry={handleRetry} />;
  if (permissions.data === undefined) return <Spinner label={i18n.t("orgAccess.loading")} />;
  return <PermissionChecklist permissions={permissions.data} {...props} />;
}
