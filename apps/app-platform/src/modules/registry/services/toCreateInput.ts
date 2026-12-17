import type { CreateCustomerServiceInput } from "@fundusstack/platform-sdk";
import type { ICustomerServiceDraft } from "../interfaces/ICustomerServiceDraft.ts";

/**
 * The registration of the form: trimmed, without a name when none was typed.
 *
 * @param draft The form as typed.
 * @returns What `customerServices.create` sends.
 */
export function toCreateInput(draft: ICustomerServiceDraft): CreateCustomerServiceInput {
  const name = draft.name.trim();
  return {
    slug: draft.slug.trim(),
    url: draft.url.trim(),
    certificateAuthority: draft.certificateAuthority.trim(),
    ...(name === "" ? {} : { name }),
  };
}
