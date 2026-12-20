import type { IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import type { ICheckModuleArgs } from "../interfaces/ICheckModuleArgs.ts";

/**
 * What the checks of a customer module need of it, as read or saved.
 *
 * @param module The module with its `etag`.
 * @returns Its id, registered slug and name, and its `etag`.
 */
export function checkArgsOf(module: IVersionedCustomerModule): ICheckModuleArgs {
  const slug = module.slug ?? "";
  return { id: module.id, slug, name: module.name ?? slug, etag: module.etag };
}
