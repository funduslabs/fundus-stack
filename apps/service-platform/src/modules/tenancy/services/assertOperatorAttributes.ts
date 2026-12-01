import { FundusError } from "@fundusstack/core";
import type { TenantsUpdateDocument } from "../../../generated/interfaces/TenantsUpdateDocument.ts";

/** Attributes of a tenant that stay with the tenant's admins (`PATCH /organization`). */
const TENANT_ADMIN_ATTRIBUTES = ["defaultLocale", "settings"] as const;

/**
 * Refuses attributes of an operator's tenant change that belong to the
 * tenant's admins (`422` with `source.pointer`): operators change `name`
 * and `status` only.
 */
export function assertOperatorAttributes(attributes: TenantsUpdateDocument["data"]["attributes"]): void {
  const refused = TENANT_ADMIN_ATTRIBUTES.find((name) => attributes[name] !== undefined);
  if (refused === undefined) return;
  throw new FundusError("validation_failed", `${refused} is changed by the organization's admins.`, {
    status: 422,
    details: { source: { pointer: `/data/attributes/${refused}` } },
  });
}
