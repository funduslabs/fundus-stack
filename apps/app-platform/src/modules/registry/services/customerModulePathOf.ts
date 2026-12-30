import { MODULES_PATH } from "../constants/MODULES_PATH.ts";

/**
 * The page of a customer module.
 *
 * @param id The id of its registration.
 * @returns `/organization/modules-and-services/modules/<id>`.
 */
export function customerModulePathOf(id: string): string {
  return `${MODULES_PATH}/${encodeURIComponent(id)}`;
}
