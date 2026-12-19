import type { ISignInRealm } from "../interfaces/ISignInRealm.ts";
import { OPERATOR_PARTITION } from "../constants/OPERATOR_PARTITION.ts";

/**
 * The `tenant_id` the rows of a realm are stored under.
 *
 * @param realm - The sign-in realm: a tenant's users or the operators.
 * @returns The tenant's id, or the operator partition.
 */
export function partitionOf(realm: ISignInRealm): string {
  return realm.kind === "user" ? realm.tenant.id : OPERATOR_PARTITION;
}
