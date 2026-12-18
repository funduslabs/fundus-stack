import type { PermissionCheck } from "../interfaces/PermissionCheck.ts";
import { toApiObject } from "./toApiObject.ts";
import { toApiSubject } from "./toApiSubject.ts";

/**
 * Turns a permission check into the resource, permission and subject
 * members of SpiceDB's check requests.
 */
export function toApiCheck(check: PermissionCheck): Record<string, unknown> {
  return {
    resource: toApiObject(check.resource),
    permission: check.permission,
    subject: toApiSubject(check.subject),
  };
}
