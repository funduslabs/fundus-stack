import type { ICreateCustomerModuleArgs } from "@fundusstack/platform-sdk";
import type { ICustomerModuleDraft } from "../interfaces/ICustomerModuleDraft.ts";

/**
 * The registration of the form, trimmed, without a description when none was
 * typed. A module is registered switched off; it is switched on once it
 * passed its checks.
 *
 * @param draft The form as typed.
 * @returns What `customerModules.create` sends.
 */
export function toCreateModuleInput(draft: ICustomerModuleDraft): ICreateCustomerModuleArgs {
  const description = draft.description.trim();
  return {
    slug: draft.slug.trim(),
    name: draft.name.trim(),
    url: draft.url.trim(),
    status: "disabled",
    ...(description === "" ? {} : { description }),
  };
}
