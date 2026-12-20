import type { ICustomerModule } from "@fundusstack/platform-sdk";
import type { ICustomerModuleDraft } from "../interfaces/ICustomerModuleDraft.ts";

/**
 * The form of a registered customer module.
 *
 * @param module The module as read.
 * @returns Its slug, name, description and URL as the form holds them.
 */
export function moduleDraftOf(module: ICustomerModule): ICustomerModuleDraft {
  return {
    slug: module.slug ?? "",
    name: module.name ?? "",
    description: module.description ?? "",
    url: module.url ?? "",
  };
}
