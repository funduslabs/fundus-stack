import { Fieldset, Spinner } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useAllRoles } from "../hooks/useAllRoles.ts";
import type { IAccessChoiceProps } from "../interfaces/IAccessChoiceProps.ts";
import { RoleChoiceItem } from "./RoleChoiceItem.tsx";

/**
 * Every role of the organisation but `member`, which every active user
 * holds and which is never given or taken, as checkboxes.
 *
 * @param props What the subject holds and the choice.
 * @returns The choice, or its loading or read error.
 */
export function RoleChoice({ assigned, selected, onSelectedChange }: IAccessChoiceProps): JSX.Element {
  const { i18n } = useHost();
  const roles = useAllRoles();
  function handleRetry(): void {
    void roles.refetch();
  }
  if (roles.isError) return <InlineReadError error={roles.error} onRetry={handleRetry} />;
  if (roles.data === undefined) return <Spinner label={i18n.t("orgAccess.loading")} />;
  return (
    <Fieldset legend={i18n.t("orgAccess.roles.title")}>
      {roles.data
        .filter((role) => role.builtIn !== "member")
        .map((role) => (
          <RoleChoiceItem
            key={role.id}
            role={role}
            isAssigned={assigned.has(role.id)}
            selected={selected}
            onSelectedChange={onSelectedChange}
          />
        ))}
    </Fieldset>
  );
}
