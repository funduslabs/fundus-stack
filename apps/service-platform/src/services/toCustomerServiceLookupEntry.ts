import type { ICustomerService } from "../interfaces/ICustomerService.ts";
import type { ICustomerServiceLookupEntry } from "../interfaces/ICustomerServiceLookupEntry.ts";

/**
 * What `service-gateway` needs of a customer service to reach it.
 */
export function toCustomerServiceLookupEntry(customerService: ICustomerService): ICustomerServiceLookupEntry {
  return {
    slug: customerService.slug,
    url: customerService.url,
    certificateAuthority: customerService.certificateAuthority,
    status: customerService.status,
  };
}
