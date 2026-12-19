import { findUserById } from "../../../repositories/findUserById.ts";
import type { IIsSessionSubjectActiveArgs } from "../interfaces/IIsSessionSubjectActiveArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Whether the user or operator of a session may still use it: an active
 * user of the tenant, or an address still listed in `platform.operators`
 * (removing an operator ends its sessions at once).
 *
 * @param input - The realm, the session and the transaction the user is looked up in.
 * @returns `true` while the user or operator may use the session.
 */
export async function isSessionSubjectActive(input: IIsSessionSubjectActiveArgs): Promise<boolean> {
  if (input.realm.kind === "operator") return usePlatformConfig().operators.includes(input.session.email);
  const user = await findUserById(input.transaction, { userId: input.session.subjectId });
  return user?.status === "active";
}
