import { useServiceAccount } from "@fundusstack/platform-sdk/react";
import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../hooks/useHolds.ts";
import { ServiceAccountAccess } from "./ServiceAccountAccess.tsx";

/**
 * The roles and permissions given to the service account of the address,
 * for its page in the directory (`platform.view_access`; nothing without
 * it; changes with `platform.manage_access`). It reads the account from the
 * query the page made.
 *
 * @returns The section, or nothing.
 */
export function ServiceAccountAccessSection(): JSX.Element | null {
  const { serviceAccountId } = useParams({ strict: false });
  const canView = useHolds(PLATFORM_PERMISSIONS.viewAccess);
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageAccess);
  const account = useServiceAccount(serviceAccountId);
  if (!canView || account.data === undefined) return null;
  return <ServiceAccountAccess serviceAccount={account.data} canManage={canManage} />;
}
