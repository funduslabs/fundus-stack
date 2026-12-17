import { CUSTOMER_SERVICES_PATH } from "../constants/CUSTOMER_SERVICES_PATH.ts";

/**
 * The page of one customer service.
 *
 * @param id The id of the service.
 * @returns Its path, e.g. `/organization/customer-services/0190…`.
 */
export function customerServicePathOf(id: string): string {
  return `${CUSTOMER_SERVICES_PATH}/${encodeURIComponent(id)}`;
}
