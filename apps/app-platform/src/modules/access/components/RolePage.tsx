import { Spinner } from "@fundusstack/ui";
import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationResource } from "../../../hooks/useOrganizationResource.ts";
import type { IRoleAttributes } from "../interfaces/IRoleAttributes.ts";
import { RoleDetails } from "./RoleDetails.tsx";

/**
 * A role: its permissions and who holds it directly. Holders of
 * `platform.manage_access` change the permissions of custom roles and of
 * `admin` and `member` (never `owner`'s), rename and delete custom roles,
 * and give the role to users, teams and service accounts.
 *
 * @returns The page.
 */
export function RolePage(): JSX.Element {
  const { i18n } = useHost();
  const { roleId = "" } = useParams({ strict: false });
  const role = useOrganizationResource<IRoleAttributes>(`/roles/${encodeURIComponent(roleId)}`);
  if (role.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (role.data === undefined) return <ReadFailure error={role.error} />;
  return <RoleDetails key={role.data.resource.id} role={role.data} />;
}
