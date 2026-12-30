import { usePermission } from "@fundusstack/platform-sdk/react";
import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { PermissionSkeleton } from "./PermissionSkeleton.tsx";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { PermissionDetails } from "./PermissionDetails.tsx";

/**
 * A permission: its label, description and namespace, and who holds it
 * directly (`platform.view_access`), with the actions to give it and take
 * it back (`platform.manage_access`; the API refuses what the user does
 * not hold and products that are not enabled).
 *
 * @returns The page.
 */
export function PermissionPage(): JSX.Element {
  const { permissionId = "" } = useParams({ strict: false });
  const permission = usePermission(permissionId);
  if (permission.isPending) return <PermissionSkeleton />;
  if (permission.data === undefined) return <ReadFailure error={permission.error} />;
  return <PermissionDetails permission={permission.data} />;
}
