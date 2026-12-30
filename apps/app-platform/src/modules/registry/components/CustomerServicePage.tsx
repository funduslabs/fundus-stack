import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { CustomerServiceDetail } from "./CustomerServiceDetail.tsx";

/**
 * One customer service (`/organization/modules-and-services/services/$customerServiceId`):
 * its slug, address in the proxy and status, changing its name, URL and
 * certificate authority, disabling and removing it. Needs
 * `platform.manage_services`; without it the page is not found.
 *
 * @returns The page.
 */
export function CustomerServicePage(): JSX.Element {
  const { session } = useHost();
  const { customerServiceId } = useParams({ strict: false });
  if (!session.permissions.includes(PLATFORM_PERMISSIONS.manageServices) || customerServiceId === undefined)
    return <NotFoundPage />;
  return <CustomerServiceDetail id={customerServiceId} />;
}
