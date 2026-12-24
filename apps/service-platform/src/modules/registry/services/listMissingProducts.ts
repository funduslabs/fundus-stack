import { useProductRegistry } from "../../../clients/useProductRegistry.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * The products this replica could not reach and has no earlier manifest of
 * (`registeredOutcomeOf`). They are off here: their requests, their modules
 * and their OAuth resources (`invalid_target`), while another replica may
 * have their manifests.
 *
 * @returns The products as registered now.
 */
export function listMissingProducts(): readonly IRegisteredProduct[] {
  return useProductRegistry().products.filter((product) => product.status === "unreachable");
}
