import { computeEtag } from "@fundusstack/server";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";
import { toTenantProductResource } from "./toTenantProductResource.ts";

/**
 * The strong `ETag` of a product of a tenant. It leaves out the number of
 * users, so it changes with what a `PATCH` changes, not with every user
 * who gets or loses `<slug>.use` between a `GET` and the `PATCH`.
 */
export function tenantProductEtagOf(tenantId: string, view: ITenantProductView): string {
  const { activeUsers: _activeUsers, ...withoutUsers } = view;
  return computeEtag(toTenantProductResource(tenantId, withoutUsers));
}
