import { Fieldset, SkeletonGroup, TileGridSkeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * The `RoleChoice` while the roles are read: tiles with a title, a description and the number of permissions.
 *
 * @returns The placeholders.
 */
export function RoleChoiceSkeleton(): JSX.Element {
  const { i18n } = useHost();
  return (
    <Fieldset legend={i18n.fixed("orgAccess.roles.title")}>
      <SkeletonGroup label={i18n.t("orgAccess.loading")}>
        <TileGridSkeleton footer="badge" />
      </SkeletonGroup>
    </Fieldset>
  );
}
