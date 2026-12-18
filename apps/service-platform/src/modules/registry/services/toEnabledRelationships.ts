import type { IRelationship } from "@fundusstack/authz";
import type { TenantProductInput } from "../../../interfaces/TenantProductInput.ts";
import { toEnabledRelationship } from "../../../services/toEnabledRelationship.ts";
import { toServiceMemberRelationship } from "./toServiceMemberRelationship.ts";

/**
 * The two relationships an enabled product has in SpiceDB:
 * `tenant#enabled_<namespace>@product:<slug>` and
 * `tenant#member@service_account:<slug>`.
 */
export function toEnabledRelationships(input: TenantProductInput): IRelationship[] {
  return [toEnabledRelationship(input), toServiceMemberRelationship(input)];
}
