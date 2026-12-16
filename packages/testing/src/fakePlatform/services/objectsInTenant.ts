import { checkBulkPermissions } from "@fundusstack/authz";
import type { TenantObjectsInput } from "../interfaces/TenantObjectsInput.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Which objects belong to a tenant, as the platform decides it: the tenant
 * itself, and objects whose `tenant` relation names it (every definition
 * has one). Wildcards (`user:*`) belong to every tenant, since every
 * permission ends with `& tenant->member`.
 */
export async function objectsInTenant(input: TenantObjectsInput): Promise<boolean[]> {
  const asked = input.objects.filter((object) => object.type !== "tenant" && object.id !== "*");
  const result =
    asked.length === 0
      ? { allowed: [] }
      : unwrapSpiceDb(
          await checkBulkPermissions(input.state, {
            checks: asked.map((object) => ({
              resource: { type: object.type, id: object.id },
              permission: "tenant",
              subject: { type: "tenant", id: input.tenantId },
            })),
            consistency: input.consistency,
          }),
        );
  let answered = 0;
  return input.objects.map((object) => {
    if (object.type === "tenant") return object.id === input.tenantId;
    if (object.id === "*") return true;
    return result.allowed[answered++] === true;
  });
}
