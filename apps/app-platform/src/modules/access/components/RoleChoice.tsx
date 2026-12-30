import { Fieldset, TileGrid } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useAllRoles } from "../hooks/useAllRoles.ts";
import type { IAccessChoiceProps } from "../interfaces/IAccessChoiceProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { matchesRole } from "../services/matchesRole.ts";
import { RoleChoiceItem } from "./RoleChoiceItem.tsx";
import { RoleChoiceSkeleton } from "./RoleChoiceSkeleton.tsx";

/**
 * Every role of the organisation but `member`, which every active user
 * holds and which is never given or taken, as tiles with checkboxes.
 *
 * @param props What the subject holds, the choice and the search.
 * @returns The choice, or its loading or read error.
 */
export function RoleChoice({
  assigned,
  search,
  selected,
  onSelectedChange,
}: IAccessChoiceProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const roles = useAllRoles();
  function handleRetry(): void {
    void roles.refetch();
  }
  if (roles.isError) return <InlineReadError error={roles.error} onRetry={handleRetry} />;
  if (roles.data === undefined) return <RoleChoiceSkeleton />;
  const found = roles.data.filter((role) => role.builtIn !== "member" && matchesRole(role, search));
  if (found.length === 0 && search.trim() !== "") {
    return (
      <p className="py-6 text-center text-fg-muted">{t("rolesSearchEmpty", { search: search.trim() })}</p>
    );
  }
  return (
    <Fieldset legend={i18n.fixed("orgAccess.roles.title")}>
      <TileGrid>
        {found.map((role) => (
          <RoleChoiceItem
            key={role.id}
            role={role}
            search={search.trim()}
            isAssigned={assigned.has(role.id)}
            selected={selected}
            onSelectedChange={onSelectedChange}
          />
        ))}
      </TileGrid>
    </Fieldset>
  );
}
