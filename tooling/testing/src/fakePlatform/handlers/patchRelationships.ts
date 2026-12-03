import { readRelationships, writeRelationships, type RelationshipUpdate } from "@funduslabs/authz";
import { FundusError } from "@funduslabs/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { formatSubjectReference } from "../mappers/formatSubjectReference.ts";
import { parseObjectReference } from "../mappers/parseObjectReference.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import type { IdempotentWrite } from "../interfaces/IdempotentWrite.ts";
import type { RelationshipsWriteInput } from "../interfaces/RelationshipsWriteInput.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { assertTenantLinksDroppedLast } from "../services/assertTenantLinksDroppedLast.ts";
import { serializeWrite } from "../services/serializeWrite.ts";
import { assertOwnNamespace } from "../services/assertOwnNamespace.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { assertJsonContentType } from "../services/assertJsonContentType.ts";
import { parseJsonObject } from "../services/parseJsonObject.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { readBody } from "../services/readBody.ts";

/** Most updates of one batch. */
const MAX_UPDATES = 1000;

/** Longest `Idempotency-Key`. */
const MAX_IDEMPOTENCY_KEY_LENGTH = 255;

/** The operations of an update. */
const OPERATIONS: ReadonlySet<string> = new Set(["touch", "create", "delete"]);

/** A relation name. */
const RELATION_PATTERN = /^[a-z0-9_]+$/u;

/** An RFC 3339 timestamp with an offset, as `expiresAt` of the platform's `Relationship`. */
const TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/u;

/**
 * `PATCH /api/platform/v1/authz/relationships` (ADR G-0012 §6.3, §6.5): the
 * product applies a batch of `touch`, `create` and `delete` updates
 * atomically, only to resources of its namespace and only in its token's
 * tenant: a `tenant` relation must name that tenant, a resource that joins
 * a tenant in the batch must not belong to another, every other resource
 * and subject must belong to the tenant (`403`). A `create` of an existing
 * relationship fails the batch (`409`), and so does deleting a `tenant`
 * link while other relationships of the resource remain. Writes run one
 * after another. `204` with `Fundus-ZedToken`.
 * With `Idempotency-Key`, a retry with the same body gets the first
 * answer again; the key with another body is `422`, while the first still
 * runs `409`.
 */
export async function patchRelationships(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const { state } = input;
  readAuthzQuery(input.url, []);
  const text = await readBody(input.request);
  assertJsonContentType(input.request, text);
  const header = input.request.headers["idempotency-key"];
  const key = Array.isArray(header) ? header[0] : header;
  if (key !== undefined && key.length > MAX_IDEMPOTENCY_KEY_LENGTH) {
    throw new FundusError(
      "invalid_request",
      `Idempotency-Key has at most ${MAX_IDEMPOTENCY_KEY_LENGTH} characters.`,
      {
        status: 400,
        details: { source: { header: "Idempotency-Key" } },
      },
    );
  }
  if (key === undefined || key === "") {
    send(input, await writeTenantRelationships(input, { caller, text }));
    return;
  }
  const storeKey = `${caller.tenantId}:${caller.subject === undefined ? "product" : formatSubjectReference(caller.subject)}:${key}`;
  const stored = state.idempotentWrites.get(storeKey);
  if (stored !== undefined) {
    if (stored.fingerprint !== text) {
      throw new FundusError(
        "idempotency_key_reused",
        "This Idempotency-Key was used for a different request.",
        {
          status: 422,
          details: { source: { header: "Idempotency-Key" } },
        },
      );
    }
    if (stored.zedToken === undefined) {
      throw new FundusError(
        "idempotency_key_in_use",
        "A request with this Idempotency-Key is still running.",
        {
          status: 409,
          details: { source: { header: "Idempotency-Key" } },
        },
      );
    }
    send(input, stored.zedToken);
    return;
  }
  const write: IdempotentWrite = { fingerprint: text };
  state.idempotentWrites.set(storeKey, write);
  try {
    write.zedToken = await writeTenantRelationships(input, { caller, text });
  } catch (error) {
    state.idempotentWrites.delete(storeKey);
    throw error;
  }
  send(input, write.zedToken);
}

/** Answers `204` with the ZedToken of the write. */
function send(input: FakeRequest, zedToken: string): void {
  input.response.writeHead(204, { "fundus-zedtoken": zedToken }).end();
}

/** Checks and applies the batch of a request body; returns the ZedToken. */
async function writeTenantRelationships(
  input: FakeRequest,
  request: RelationshipsWriteInput,
): Promise<string> {
  const { state } = input;
  const { caller } = request;
  const updates = toUpdates(parseJsonObject(request.text)["updates"]);
  assertOwnNamespace({
    namespace: state.namespace,
    types: updates.map((update) => update.relationship.resource.type),
  });
  const tenantLinks = updates.filter((update) => update.relationship.relation === "tenant");
  if (
    tenantLinks.some(
      ({ relationship }) =>
        relationship.subject.type !== "tenant" || relationship.subject.id !== caller.tenantId,
    )
  ) {
    throw notHeld("A tenant relation must name the organization of the token.");
  }
  const joining = new Set(
    tenantLinks
      .filter((update) => update.operation !== "delete")
      .map(({ relationship }) => formatSubjectReference(relationship.resource)),
  );
  return serializeWrite(state, () =>
    askSpiceDb(async () => {
      await assertTenantLinksDroppedLast(
        state,
        updates.filter((update) => update.operation === "delete").map((update) => update.relationship),
      );
      for (const key of joining) {
        const resource = parseObjectReference(key, { pointer: "/updates" });
        const owners = await readRelationships(state, {
          filter: { resourceType: resource.type, resourceId: resource.id, relation: "tenant" },
          consistency: { kind: "full" },
        });
        if (owners.some((owner) => owner.subject.id !== caller.tenantId)) {
          throw notHeld(`${key} belongs to another organization.`);
        }
      }
      const others = updates
        .flatMap((update) => [update.relationship.resource, update.relationship.subject])
        .filter((object) => !joining.has(formatSubjectReference({ type: object.type, id: object.id })));
      const inTenant = await objectsInTenant({
        state,
        tenantId: caller.tenantId,
        objects: others,
        consistency: { kind: "full" },
      });
      const outside = others.find((_object, index) => inTenant[index] !== true);
      if (outside !== undefined)
        throw notHeld(`${outside.type}:${outside.id} does not belong to the organization.`);
      try {
        return await writeRelationships(state, { updates });
      } catch (error) {
        if (error instanceof Error && "spiceDbStatus" in error && error.spiceDbStatus === 409) {
          throw new FundusError("conflict", "A relationship to create exists already.", { status: 409 });
        }
        throw error;
      }
    }),
  );
}

/** The updates of the body; `400` when they are not 1 to 1000 valid updates. */
function toUpdates(value: unknown): RelationshipUpdate[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_UPDATES) {
    throw new FundusError("invalid_request", `updates must hold 1 to ${MAX_UPDATES} updates.`, {
      status: 400,
      details: { source: { pointer: "/updates" } },
    });
  }
  return value.map((item: unknown, index) => {
    const update = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const relationship = (
      typeof update["relationship"] === "object" && update["relationship"] !== null
        ? update["relationship"]
        : {}
    ) as Record<string, unknown>;
    const operation = update["operation"];
    const relation = relationship["relation"];
    if (typeof operation !== "string" || !OPERATIONS.has(operation)) {
      throw invalid(`/updates/${index}/operation`, "operation must be touch, create or delete.");
    }
    if (typeof relation !== "string" || !RELATION_PATTERN.test(relation)) {
      throw invalid(`/updates/${index}/relationship/relation`, "relation must be a relation name.");
    }
    const expiresAt = relationship["expiresAt"];
    if (
      expiresAt !== undefined &&
      (typeof expiresAt !== "string" ||
        !TIMESTAMP_PATTERN.test(expiresAt) ||
        Number.isNaN(Date.parse(expiresAt)))
    ) {
      // Like the platform, a valid expiry is accepted and not applied.
      throw invalid(
        `/updates/${index}/relationship/expiresAt`,
        "expiresAt must be a timestamp with an offset.",
      );
    }
    return {
      operation: operation as RelationshipUpdate["operation"],
      relationship: {
        resource: parseObjectReference(relationship["resource"], {
          pointer: `/updates/${index}/relationship/resource`,
        }),
        relation,
        subject: parseSubjectReference(relationship["subject"], {
          pointer: `/updates/${index}/relationship/subject`,
        }),
      },
    };
  });
}

/** `400` `invalid_request` at a pointer. */
function invalid(pointer: string, detail: string): FundusError {
  return new FundusError("invalid_request", detail, { status: 400, details: { source: { pointer } } });
}

/** `403` `permission_not_held`. */
function notHeld(detail: string): FundusError {
  return new FundusError("permission_not_held", detail, { status: 403 });
}
