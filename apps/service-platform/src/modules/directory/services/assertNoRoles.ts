import { FundusError } from "@fundusstack/core";
import type { RoleLinkageDocument } from "../../../generated/interfaces/RoleLinkageDocument.ts";

/**
 * Throws `422` for roles named in an invitation: no role can be found yet,
 * so every role id is unknown until the access module manages roles.
 */
export function assertNoRoles(roles: RoleLinkageDocument | undefined): void {
  if (roles === undefined || roles.data.length === 0) return;
  throw new FundusError("validation_failed", "The role does not exist.", {
    status: 422,
    details: { source: { pointer: "/data/relationships/roles/data/0" } },
  });
}
