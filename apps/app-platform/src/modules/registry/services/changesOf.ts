import type { CustomerService, UpdateCustomerServiceInput } from "@fundusstack/platform-sdk";
import type { ICustomerServiceDraft } from "../interfaces/ICustomerServiceDraft.ts";

/**
 * What the form changes of a customer service: only the members that
 * differ from what was read, trimmed. An empty name keeps the current one.
 *
 * @param service The service as read.
 * @param draft The form as typed.
 * @returns The changes without the `etag`.
 */
export function changesOf(
  service: CustomerService,
  draft: ICustomerServiceDraft,
): Omit<UpdateCustomerServiceInput, "etag"> {
  const name = draft.name.trim();
  const url = draft.url.trim();
  const certificateAuthority = draft.certificateAuthority.trim();
  return {
    ...(name !== "" && name !== service.name ? { name } : {}),
    ...(url !== service.url ? { url } : {}),
    ...(certificateAuthority !== service.certificateAuthority?.trim() ? { certificateAuthority } : {}),
  };
}
