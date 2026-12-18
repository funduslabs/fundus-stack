import type { ICustomerService } from "@fundusstack/platform-sdk";
import type { ICustomerServiceDraft } from "../interfaces/ICustomerServiceDraft.ts";

/**
 * The form of a registered customer service.
 *
 * @param service The service as read.
 * @returns Its name, URL and certificate authority as the form holds them.
 */
export function draftOf(service: ICustomerService): ICustomerServiceDraft {
  return {
    slug: service.slug ?? "",
    name: service.name ?? "",
    url: service.url ?? "",
    certificateAuthority: service.certificateAuthority ?? "",
  };
}
