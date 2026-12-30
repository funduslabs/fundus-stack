import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { AccessSection } from "./AccessSection.tsx";

/**
 * The roles and permissions given to a service account, for its page in
 * the directory (`platform.view_access`; nothing without it; changes with
 * `platform.manage_access`).
 *
 * @param props The account the page has read.
 * @returns The section, or nothing.
 */
export function ServiceAccountAccessSection({
  serviceAccount,
}: {
  readonly serviceAccount: IServiceAccount;
}): JSX.Element | null {
  const canView = useHolds(PLATFORM_PERMISSIONS.viewAccess);
  if (!canView) return null;
  const { id, name } = serviceAccount;
  return <AccessSection subject={{ type: "service-accounts", id }} subjectName={name ?? id} />;
}
