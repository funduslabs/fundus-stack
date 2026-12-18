import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { SessionSubjectInput } from "../interfaces/SessionSubjectInput.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Whether the user or operator of a session may still use it: an active
 * user of the tenant, or an address still listed in `platform.operators`
 * (removing an operator ends its sessions at once, ADR G-0012 §1.5).
 */
export async function isSessionSubjectActive(
  context: RequestContext,
  input: SessionSubjectInput,
): Promise<boolean> {
  if (input.realm.kind === "operator") return usePlatformConfig().operators.includes(input.session.email);
  const user = await findUserById(input.transaction, { userId: input.session.subjectId });
  return user?.status === "active";
}
