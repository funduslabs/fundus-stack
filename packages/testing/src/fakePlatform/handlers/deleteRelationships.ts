import { writeRelationships } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { checkCallerPermission } from "../services/checkCallerPermission.ts";
import { checkQueryPattern } from "../services/checkQueryPattern.ts";
import { checkTenantLinksDroppedLast } from "../services/checkTenantLinksDroppedLast.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { readTenantRelationships } from "../services/readTenantRelationships.ts";
import { serializeWrite } from "../services/serializeWrite.ts";
import { spiceDbFailure } from "../services/spiceDbFailure.ts";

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
export async function deleteRelationships(input: FakeRequest): Promise<IResult<void, FakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  const permitted = await checkCallerPermission({
    state: input.state,
    caller: caller.value,
    permission: "platform_write_relationships",
  });
  if (!permitted.isOk) return permitted;
  const url = readAuthzQuery(input.url, [
    "filter[resourceType]",
    "filter[resourceId]",
    "filter[relation]",
    "filter[subject]",
  ]);
  if (!url.isOk) return url;
  const query = url.value.searchParams;
  const pattern = checkQueryPattern(query, {
    name: "filter[resourceType]",
    pattern: TYPE_PATTERN,
    required: true,
  });
  if (!pattern.isOk) return pattern;
  const zedToken = await serializeWrite(input.state, () =>
    deleteMatching(input, { tenantId: caller.value.tenantId, query }),
  );
  if (!zedToken.isOk) return zedToken;
  input.response.writeHead(204, { "fundus-zedtoken": zedToken.value }).end();
  return ok(undefined);
}

/** Deletes the matching relationships of the tenant in batches; the ZedToken of the last batch. */
async function deleteMatching(
  input: FakeRequest,
  filter: { readonly tenantId: string; readonly query: URLSearchParams },
): Promise<IResult<string, FakeError>> {
  const read = await readTenantRelationships({
    state: input.state,
    tenantId: filter.tenantId,
    query: filter.query,
    consistency: { kind: "full" },
  });
  if (!read.isOk) return read;
  const doomed = read.value.map(({ resource, relation, subject }) => ({ resource, relation, subject }));
  const linksLast = await checkTenantLinksDroppedLast(input.state, doomed);
  if (!linksLast.isOk) return linksLast;
  let written = "";
  for (let start = 0; start === 0 || start < doomed.length; start += BATCH_SIZE) {
    const batch = await writeRelationships(input.state, {
      updates: doomed
        .slice(start, start + BATCH_SIZE)
        .map((relationship) => ({ operation: "delete" as const, relationship })),
    });
    if (!batch.isOk) return err(spiceDbFailure(batch.error));
    written = batch.value;
  }
  return ok(written);
}
