import { permissionNotHeldError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Refuses a raw relationship write or delete of the authorisation API:
 * only product principals change relationships, in their own namespace
 * and tenant (ADR G-0012 §6.3); users and personal access tokens never do,
 * and platform relationships change only through resource endpoints. Every
 * principal the platform authenticates today is such a caller, so the
 * answer is `403` until product credentials exist (registry).
 */
export async function refuseRelationshipChange(_context: RequestContext): Promise<never> {
  throw permissionNotHeldError("Only product principals change relationships, in their own namespace.");
}
