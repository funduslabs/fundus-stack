import { EmptyState, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Lock } from "lucide-react";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { ApplicationsTable } from "./ApplicationsTable.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The OAuth applications (MCP clients) that registered themselves with the
 * organization (`/organization/applications`): name and client id, status,
 * registration and last use, filtered by status and name and sorted by the
 * platform. Blocking revokes every user's authorisation and the tokens of
 * the application at once; unblocking restores nothing. Needs
 * `platform.manage_applications`; without it the page says so and reads
 * nothing.
 *
 * @returns The page.
 */
export function ApplicationsPage(): JSX.Element {
  const t = useRegistryText();
  const { session } = useHost();
  return (
    <Page>
      <PageHeader title={t.fixed("applicationsTitle")} description={t.fixed("applicationsDescription")} />
      {session.permissions.includes(PLATFORM_PERMISSIONS.manageApplications) ? (
        <ApplicationsTable />
      ) : (
        <EmptyState
          icon={<Lock />}
          title={t.fixed("applicationsNoPermission")}
          description={t.fixed("applicationsNoPermissionDescription")}
        />
      )}
    </Page>
  );
}
