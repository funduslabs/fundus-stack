import { formatExchange, readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { setTimeout as sleep } from "node:timers/promises";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import { parseRelationship } from "../spiceDb/parseRelationship.ts";

/**
 * Whether `GET /authz/relationships` (`listRelationships`) of the
 * organization lists exactly this relationship, as its owner reads it with
 * `Fundus-Consistency: full`, e.g. `team:01900000-…#member@user:01900000-…`
 * or a resource of a customer service as the API names it
 * (`x-invoices/invoice:42#editor@user:…`). The exchanges are not the
 * scenario's. A `429` is waited out as `Retry-After` says; `undefined` then
 * asks the caller to try again.
 */
export async function listsRelationship(
  world: PlatformWorld,
  input: { readonly tenant: string; readonly relationship: string },
): Promise<boolean | undefined> {
  const tenant = requireTenant(world, input.tenant);
  if (tenant.ownerAlias === undefined)
    throw new Error(`The tenant "${input.tenant}" has no owner to read its relationships.`);
  const { resource, relation } = parseRelationship(input.relationship);
  const query = new URLSearchParams({
    "filter[resourceType]": resource.type,
    "filter[resourceId]": resource.id,
    "filter[relation]": relation,
    "page[size]": "200",
  });
  const exchange = await sendClientRequest({
    port: world.environment.service.port,
    client: requirePrincipal(world, tenant.ownerAlias).client,
    request: {
      method: "GET",
      host: tenant.host,
      path: `/api/platform/v1/authz/relationships?${query.toString()}`,
      headers: { "fundus-consistency": "full" },
    },
  });
  if (exchange.response.status === 429) {
    await sleep(Number(exchange.response.headers["retry-after"] ?? "1") * 1000);
    return undefined;
  }
  if (exchange.response.status !== 200) throw new Error(`Expected 200:\n${formatExchange(exchange)}`);
  const listed = readJsonPointer(exchange.response.json, "/data");
  return Array.isArray(listed) && listed.some((item) => readJsonPointer(item, "/id") === input.relationship);
}
