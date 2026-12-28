import type { IRole } from "@fundusstack/platform-sdk";
import { DataTable } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useRowDialog } from "../../../hooks/useRowDialog.ts";
import { ROLE_ROW_DIALOGS } from "../constants/ROLE_ROW_DIALOGS.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { useRoleColumns } from "../hooks/useRoleColumns.tsx";
import { useRoleRowActions } from "../hooks/useRoleRowActions.tsx";
import type { IRoleRowAction } from "../interfaces/IRoleRowAction.ts";
import type { IRolesTableProps } from "../interfaces/IRolesTableProps.ts";

/**
 * The table of the roles: a row opens its role, and its menu gives the
 * role to more principals, renames or deletes it. A gap sets the built-in
 * roles apart from the custom ones, except in the results of a search.
 *
 * @param props See {@link IRolesTableProps}.
 * @returns The table and the dialog of the action chosen last.
 */
export function RolesTable({ roles, search }: IRolesTableProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const navigate = useNavigate();
  const columns = useRoleColumns(search);
  const { choice, id, state, choose } = useRowDialog<IRoleRowAction>();
  const getRowActions = useRoleRowActions(choose);
  function handleRowClick(role: IRole): void {
    void navigate({ to: `/organization/roles/${encodeURIComponent(role.id)}` });
  }
  // While searching, the rows are one list of results.
  const lastBuiltIn = search === "" ? roles?.findLast((role) => role.builtIn != null) : undefined;
  const Dialog = choice === undefined ? undefined : ROLE_ROW_DIALOGS[choice.kind];
  return (
    <>
      <DataTable
        caption={i18n.t("orgAccess.roles.title")}
        columns={columns}
        rows={roles ?? []}
        getRowId={(role) => role.id}
        getRowLabel={(role) => role.name ?? role.id}
        onRowClick={handleRowClick}
        getRowActions={getRowActions}
        getHasGapBelow={(role) => role.id === lastBuiltIn?.id}
        emptyState={search === "" ? undefined : t("rolesSearchEmpty", { search })}
        isLoading={roles === undefined}
      />
      {choice !== undefined && Dialog !== undefined && <Dialog key={id} role={choice.role} {...state} />}
    </>
  );
}
