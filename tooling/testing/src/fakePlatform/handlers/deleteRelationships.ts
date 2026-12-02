import { writeRelationships } from "@funduslabs/authz";
import { FundusError } from "@funduslabs/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { readTenantRelationships } from "../services/readTenantRelationships.ts";

/**
 * `DELETE /api/platform/v1/authz/relationships` (ADR G-0012 §6.1, §6.3):
 * the product deletes every relationship of its namespace that matches
 * the filters and whose resource belongs to its token's tenant;
 * `filter[resourceType]` is required. `204` with `Fundus-ZedToken`.
 */
export async function deleteRelationships(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  if (input.url.searchParams.get("filter[resourceType]") === null) {
    throw new FundusError("bad_request", "filter[resourceType] is required.", {
      status: 400,
      details: { source: { parameter: "filter[resourceType]" } },
    });
  }
  const zedToken = await askSpiceDb(async () => {
    const doomed = await readTenantRelationships({
      state: input.state,
      tenantId: caller.tenantId,
      query: input.url.searchParams,
      consistency: { kind: "full" },
    });
    return writeRelationships(input.state, {
      updates: doomed.map((relationship) => ({
        operation: "delete" as const,
        relationship: {
          resource: relationship.resource,
          relation: relationship.relation,
          subject: relationship.subject,
        },
      })),
    });
  });
  input.response.writeHead(204, { "fundus-zedtoken": zedToken }).end();
}
