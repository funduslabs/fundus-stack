import { Spinner } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { PermissionOverview } from "../../../components/PermissionOverview.tsx";
import { useAllPermissions } from "../../../hooks/useAllPermissions.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { heldPermissionsOf } from "../../../services/heldPermissionsOf.ts";
import { useTeamPermissions } from "../hooks/useTeamPermissions.ts";
import type { ITeamPermissionListProps } from "../interfaces/ITeamPermissionListProps.ts";

/**
 * The permissions a team confers on its members, read once it shows.
 *
 * @param props The team.
 * @returns The permissions, or their loading or read error.
 */
export function TeamPermissionList({ teamId }: ITeamPermissionListProps): JSX.Element {
  const { i18n } = useHost();
  const catalogue = useAllPermissions();
  const { permissionIds, isLoading, error, onRetry } = useTeamPermissions(teamId);
  if (error !== null) return <InlineReadError error={error} onRetry={onRetry} />;
  if (isLoading) return <Spinner label={i18n.t("orgAccess.loading")} />;
  return <PermissionOverview permissions={heldPermissionsOf(permissionIds, catalogue.data)} />;
}
