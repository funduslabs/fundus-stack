import { Spinner } from "@fundusstack/module-sdk/components";
import { useRoleAssignees } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import { CATALOGUE_PAGE_SIZE } from "../../../constants/CATALOGUE_PAGE_SIZE.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IRoleHoldersProps } from "../interfaces/IRoleHoldersProps.ts";
import { RoleHolder } from "./RoleHolder.tsx";

/**
 * Who of one kind holds a role directly, by name, read once it shows. Of a
 * role with very many assignees it lists the first and counts the rest;
 * the page of the role lists all.
 *
 * @param props The role, the kind and how many there are.
 * @returns The list, or its loading or read error.
 */
export function RoleHolders({ roleId, type, count }: IRoleHoldersProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const query = useRoleAssignees(roleId, { pageSize: CATALOGUE_PAGE_SIZE });
  const assignees =
    query.data?.pages.flatMap((page) => page.items).filter((item) => item.type === type) ?? [];
  const names = usePrincipalNames(assignees);
  function handleRetry(): void {
    void query.refetch();
  }
  if (query.isError) return <InlineReadError error={query.error} onRetry={handleRetry} />;
  if (query.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  const holders = assignees
    .map((assignee) => ({ assignee, name: names.get(assignee.id) ?? assignee.id }))
    .toSorted((left, right) => left.name.localeCompare(right.name));
  const more = query.hasNextPage ? count - holders.length : 0;
  return (
    <ul className="-mx-2 -my-1.5 flex flex-col">
      {holders.map((holder) => (
        <li key={holder.assignee.id}>
          <RoleHolder {...holder} />
        </li>
      ))}
      {more > 0 && (
        <li className="px-2 py-1.5 text-sm text-fg-muted">{t("rolesAssigneesMore", { count: more })}</li>
      )}
    </ul>
  );
}
