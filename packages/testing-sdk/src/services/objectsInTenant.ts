import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IObjectsInTenantArgs } from "../interfaces/IObjectsInTenantArgs.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";

/**
 * Which objects belong to a tenant, as the platform decides it: the tenant
 * itself, and objects whose `tenant` relation names it (every definition
 * has one). Wildcards (`user:*`) belong to every tenant, since every
 * permission ends with `& tenant->member`.
 *
 * @param input - The objects to check, the tenant's id, the consistency to read with and the state.
 * @returns One answer per object, in order, or the SpiceDB failure.
 */
export async function objectsInTenant(input: IObjectsInTenantArgs): Promise<IResult<boolean[], IFakeError>> {
  const asked = input.objects.filter((object) => object.type !== "tenant" && object.id !== "*");
  const result =
    asked.length === 0
      ? ok({ allowed: [] })
      : await checkBulkPermissions(input.state, {
          checks: asked.map((object) => ({
            resource: { type: object.type, id: object.id },
            permission: "tenant",
            subject: { type: "tenant", id: input.tenantId },
          })),
          consistency: input.consistency,
        });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  const { allowed } = result.value;
  let answered = 0;
  return ok(
    input.objects.map((object) => {
      if (object.type === "tenant") return object.id === input.tenantId;
      if (object.id === "*") return true;
      return allowed[answered++] === true;
    }),
  );
}
