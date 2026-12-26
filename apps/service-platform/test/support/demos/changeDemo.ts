import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import { callAsDemoService } from "./callAsDemoService.ts";

/**
 * Changes attributes of a tenant as the service for demos, with its current
 * `ETag`, or `*` for a tenant it cannot read.
 */
export async function changeDemo(
  world: PlatformWorld,
  input: { readonly alias: string; readonly attributes: object; readonly expectedStatus?: number },
): Promise<IHttpExchange> {
  const { id } = requireTenant(world, input.alias);
  const path = `/api/platform/v1/demo-tenants/${id}`;
  const read = await callAsDemoService(world, { method: "GET", path });
  return callAsDemoService(
    world,
    {
      method: "PATCH",
      path,
      headers: { "if-match": read.response.headers["etag"] ?? "*" },
      body: JSON.stringify({ data: { type: "demo-tenants", id, attributes: input.attributes } }),
    },
    input.expectedStatus,
  );
}
