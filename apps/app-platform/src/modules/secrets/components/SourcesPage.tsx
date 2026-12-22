import type { JSX } from "react";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { SourceList } from "./SourceList.tsx";

/**
 * The secret sources of the organization, also opened by the command menu
 * (`?action=create`). Needs `platform.manage_secrets`; without it the page
 * is not found.
 *
 * @returns The page.
 */
export function SourcesPage(): JSX.Element {
  return useHolds(PLATFORM_PERMISSIONS.manageSecrets) ? <SourceList /> : <NotFoundPage />;
}
