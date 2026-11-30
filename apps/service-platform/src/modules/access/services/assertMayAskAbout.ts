import {
  hasTenantPermission,
  permissionNotHeldError,
  productOf,
  subjectOf,
} from "../../../shared/authorization/index.ts";
import type { SubjectReference } from "../../../shared/clients/spicedb/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Throws `403` `permission_not_held` when an authorisation question names
 * another subject than the caller and the caller lacks
 * `platform.view_access` (ADR G-0012 §6.2): nothing is hidden, so it is not
 * a `404`. Products may ask about anyone of the tenant. A caller without
 * a subject in the tenant may ask nothing.
 */
export async function assertMayAskAbout(
  context: RequestContext,
  subjects: readonly SubjectReference[],
): Promise<void> {
  if (productOf(context) !== undefined) return;
  const caller = subjectOf(context);
  if (caller === undefined) throw permissionNotHeldError("Only principals of the organization may ask.");
  const others = subjects.some(
    (subject) => subject.type !== caller.type || subject.id !== caller.id || subject.relation !== undefined,
  );
  if (!others) return;
  if (await hasTenantPermission(context, { permission: "platform.view_access" })) return;
  throw permissionNotHeldError("Asking about another subject needs platform.view_access.");
}
