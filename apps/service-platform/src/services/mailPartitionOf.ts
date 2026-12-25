import type { IMailPartition } from "../interfaces/IMailPartition.ts";
import type { ISignInRealm } from "../interfaces/ISignInRealm.ts";
import { OPERATOR_MAIL_PARTITION } from "../constants/OPERATOR_MAIL_PARTITION.ts";

/**
 * Whom the mails of a realm belong to.
 *
 * @param realm - The sign-in realm: a tenant's users or the operators.
 * @returns The tenant, or the operators.
 */
export function mailPartitionOf(realm: ISignInRealm): IMailPartition {
  return realm.kind === "user" ? realm.tenant : OPERATOR_MAIL_PARTITION;
}
