import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { CustomerModuleDetail } from "./CustomerModuleDetail.tsx";

/**
 * One customer module (`/organization/modules-and-services/modules/$customerModuleId`): its
 * slug and state, changing its name, description and URL, switching it off
 * and on and removing it. Needs `platform.manage_modules`; without it the
 * page is not found.
 *
 * @returns The page.
 */
export function CustomerModulePage(): JSX.Element {
  const { session } = useHost();
  const { customerModuleId } = useParams({ strict: false });
  if (!session.permissions.includes(PLATFORM_PERMISSIONS.manageModules) || customerModuleId === undefined)
    return <NotFoundPage />;
  return <CustomerModuleDetail id={customerModuleId} />;
}
