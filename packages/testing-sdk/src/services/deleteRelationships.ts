import { writeRelationships } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authenticateCaller } from "./authenticateCaller.ts";
import { checkCallerPermission } from "./checkCallerPermission.ts";
import { checkQueryPattern } from "./checkQueryPattern.ts";
import { checkTenantLinksDroppedLast } from "./checkTenantLinksDroppedLast.ts";
import { readAuthzQuery } from "./readAuthzQuery.ts";
import { readTenantRelationships } from "./readTenantRelationships.ts";
import { serializeWrite } from "./serializeWrite.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";

/** A definition name, as `filter[resourceType]` of the platform. */
const TYPE_PATTERN = /^[a-z0-9_/]+$/u;

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/**
 * `DELETE /api/platform/v1/authz/relationships`:
 * the product, with its own JWT, deletes every relationship of its namespace that matches
 * the filters and whose resource belongs to its token's tenant;
 * `filter[resourceType]` is required, in batches of 1000. Deleting a
 * `tenant` link while other relationships of the resource remain is `409`.
 * `204` with the `Fundus-ZedToken` of the last batch (an empty write when
 * nothing matched).
 *
 * @param input - The product's request with its filters, the response to write and the fake platform's state.
 * @returns Nothing once the `204` is written, or the error to answer (`401`, `403`, `400`, `409`, SpiceDB failure).
 */
export async function deleteRelationships(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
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
    isRequired: true,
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
  input: IFakeRequest,
  filter: { readonly tenantId: string; readonly query: URLSearchParams },
): Promise<IResult<string, IFakeError>> {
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
