import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { ITenantProduct } from "../../../interfaces/ITenantProduct.ts";
import { toEnabledRelationship } from "../../../services/toEnabledRelationship.ts";
import { toServiceMemberRelationship } from "./toServiceMemberRelationship.ts";

/**
 * The two relationships an enabled product has in SpiceDB:
 * `tenant#enabled_<namespace>@product:<slug>` and
 * `tenant#member@service_account:<slug>`.
 *
 * @param input - The tenant and the slug of the enabled product.
 * @returns The two relationships.
 */
export function toEnabledRelationships(input: ITenantProduct): IRelationship[] {
  return [toEnabledRelationship(input), toServiceMemberRelationship(input)];
}
