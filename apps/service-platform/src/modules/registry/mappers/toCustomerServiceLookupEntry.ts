import type { CustomerService } from "../interfaces/CustomerService.ts";
import type { CustomerServiceLookupEntry } from "../interfaces/CustomerServiceLookupEntry.ts";

/**
 * What `service-gateway` needs of a customer service to reach it.
 */
export function toCustomerServiceLookupEntry(customerService: CustomerService): CustomerServiceLookupEntry {
  return {
    slug: customerService.slug,
    url: customerService.url,
    certificateAuthority: customerService.certificateAuthority,
    status: customerService.status,
  };
}
