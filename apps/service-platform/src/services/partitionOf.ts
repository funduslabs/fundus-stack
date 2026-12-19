import type { ISignInRealm } from "../interfaces/ISignInRealm.ts";
import { operatorPartition } from "../constants/operatorPartition.ts";

/**
 * The `tenant_id` the rows of a realm are stored under.
 */
export function partitionOf(realm: ISignInRealm): string {
  return realm.kind === "user" ? realm.tenant.id : operatorPartition;
}
