import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { RoleSkeleton } from "./RoleSkeleton.tsx";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { RoleDetails } from "./RoleDetails.tsx";
import { useRoleResource } from "../hooks/useRoleResource.ts";

/**
 * A role: its permissions and who holds it directly. Holders of
 * `platform.manage_access` change the permissions of custom roles and of
 * `admin` and `member` (never `owner`'s), rename and delete custom roles,
 * and give the role to users, teams and service accounts.
 *
 * @returns The page.
 */
export function RolePage(): JSX.Element {
  const { roleId = "" } = useParams({ strict: false });
  const role = useRoleResource(roleId);
  if (role.isPending) return <RoleSkeleton />;
  if (role.data === undefined) return <ReadFailure error={role.error} />;
  return <RoleDetails key={role.data.resource.id} role={role.data} />;
}
