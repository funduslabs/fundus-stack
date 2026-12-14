import type { SignInRealm } from "../interfaces/SignInRealm.ts";
import { operatorPartition } from "../../../shared/operatorPartition.ts";

/**
 * The `tenant_id` the rows of a realm are stored under.
 */
export function partitionOf(realm: SignInRealm): string {
  return realm.kind === "user" ? realm.tenant.id : operatorPartition;
}
