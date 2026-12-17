import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import { NotFoundPage } from "../../../pages/NotFoundPage.tsx";
import { MANAGE_SERVICES } from "../constants/MANAGE_SERVICES.ts";
import { CustomerServiceDetail } from "./CustomerServiceDetail.tsx";

/**
 * One customer service (`/organization/customer-services/$customerServiceId`):
 * its slug, address in the gateway and status, changing its name, URL and
 * certificate authority, disabling and removing it. Needs
 * `platform.manage_services`; without it the page is not found.
 *
 * @returns The page.
 */
export function CustomerServicePage(): JSX.Element {
  const { session } = useHost();
  const { customerServiceId } = useParams({ strict: false });
  if (!session.permissions.includes(MANAGE_SERVICES) || customerServiceId === undefined)
    return <NotFoundPage />;
  return <CustomerServiceDetail id={customerServiceId} />;
}
