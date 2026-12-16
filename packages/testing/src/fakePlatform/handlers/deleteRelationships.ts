import { writeRelationships } from "@fundusstack/authz";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { assertQueryPattern } from "../services/assertQueryPattern.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { assertCallerPermission } from "../services/assertCallerPermission.ts";
import { assertTenantLinksDroppedLast } from "../services/assertTenantLinksDroppedLast.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { readTenantRelationships } from "../services/readTenantRelationships.ts";
import { serializeWrite } from "../services/serializeWrite.ts";
import { unwrapSpiceDb } from "../services/unwrapSpiceDb.ts";

/** A definition name, as `filter[resourceType]` of the platform. */
const TYPE_PATTERN = /^[a-z0-9_/]+$/u;

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/**
 * `DELETE /api/platform/v1/authz/relationships` (ADR G-0012 §6.1, §6.3):
 * the product, with its own JWT, deletes every relationship of its namespace that matches
 * the filters and whose resource belongs to its token's tenant;
 * `filter[resourceType]` is required, in batches of 1000. Deleting a
 * `tenant` link while other relationships of the resource remain is `409`.
 * `204` with the `Fundus-ZedToken` of the last batch (an empty write when
 * nothing matched).
 */
export async function deleteRelationships(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  await assertCallerPermission({ state: input.state, caller, permission: "platform_write_relationships" });
  const { searchParams: query } = readAuthzQuery(input.url, [
    "filter[resourceType]",
    "filter[resourceId]",
    "filter[relation]",
    "filter[subject]",
  ]);
  assertQueryPattern(query, { name: "filter[resourceType]", pattern: TYPE_PATTERN, required: true });
  const zedToken = await serializeWrite(input.state, () =>
    askSpiceDb(async () => {
      const doomed = (
        await readTenantRelationships({
          state: input.state,
          tenantId: caller.tenantId,
          query,
          consistency: { kind: "full" },
        })
      ).map(({ resource, relation, subject }) => ({ resource, relation, subject }));
      await assertTenantLinksDroppedLast(input.state, doomed);
      let written = "";
      for (let start = 0; start === 0 || start < doomed.length; start += BATCH_SIZE) {
        written = unwrapSpiceDb(
          await writeRelationships(input.state, {
            updates: doomed
              .slice(start, start + BATCH_SIZE)
              .map((relationship) => ({ operation: "delete" as const, relationship })),
          }),
        );
      }
      return written;
    }),
  );
  input.response.writeHead(204, { "fundus-zedtoken": zedToken }).end();
}
