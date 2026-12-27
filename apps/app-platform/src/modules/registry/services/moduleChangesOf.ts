import type { ICustomerModule, IUpdateCustomerModuleArgs } from "@fundusstack/platform-sdk";
import type { ICustomerModuleDraft } from "../interfaces/ICustomerModuleDraft.ts";

/**
 * What the form changes of a customer module: only the members that differ
 * from what was read, trimmed.
 *
 * @param module The module as read.
 * @param draft The form as typed.
 * @returns The changes without the `etag`.
 */
export function moduleChangesOf(
  module: ICustomerModule,
  draft: ICustomerModuleDraft,
): Omit<IUpdateCustomerModuleArgs, "etag"> {
  const name = draft.name.trim();
  const description = draft.description.trim();
  const url = draft.url.trim();
  return {
    ...(name !== (module.name ?? "") ? { name } : {}),
    ...(description !== (module.description ?? "") ? { description } : {}),
    ...(url !== (module.url ?? "") ? { url } : {}),
  };
}
