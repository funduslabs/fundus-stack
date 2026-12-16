import { readRelationships, writeRelationships, type RelationshipUpdate } from "@fundusstack/authz";
import { attempt, createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { formatSubjectReference } from "../mappers/formatSubjectReference.ts";
import { parseObjectReference } from "../mappers/parseObjectReference.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import type { IdempotentWrite } from "../interfaces/IdempotentWrite.ts";
import type { RelationshipsWriteInput } from "../interfaces/RelationshipsWriteInput.ts";
import { checkCallerPermission } from "../services/checkCallerPermission.ts";
import { checkOwnNamespace } from "../services/checkOwnNamespace.ts";
import { checkTenantLinksDroppedLast } from "../services/checkTenantLinksDroppedLast.ts";
import { serializeWrite } from "../services/serializeWrite.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { readAttributes } from "../services/readAttributes.ts";
import { sendJson } from "../services/sendJson.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { spiceDbFailure } from "../services/spiceDbFailure.ts";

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
 * `POST /api/platform/v1/authz/relationship-updates` (ADR G-0012 §6.3,
 * §6.5): the product, with its own JWT (`403` `permission_missing`
 * otherwise), applies the batch of `touch`, `create` and `delete` updates
 * atomically, only to resources of its namespace and only in its token's
 * tenant: a `tenant` relation must name that tenant, a resource that joins
 * a tenant in the batch must not belong to another, every other resource
 * and subject must belong to the tenant (`403`). A `create` of an existing
 * relationship fails the batch (`409`), and so does deleting a `tenant`
 * link while other relationships of the resource remain. Writes run one
 * after another. `201` with `Fundus-ZedToken` and the `relationship-updates`
 * resource, which is not stored.
 * With `Idempotency-Key`, a retry with the same body gets the first
 * answer again; the key with another body is `422`, while the first still
 * runs `409`.
 */
export async function postRelationshipUpdates(input: FakeRequest): Promise<IResult<void, FakeError>> {
  const authenticated = await authenticateCaller(input);
  if (!authenticated.isOk) return authenticated;
  const caller = authenticated.value;
  const { state } = input;
  const query = readAuthzQuery(input.url, []);
  if (!query.isOk) return query;
  const permitted = await checkCallerPermission({
    state,
    caller,
    permission: "platform_write_relationships",
  });
  if (!permitted.isOk) return permitted;
  const read = await readAttributes(input.request, "relationship-updates");
  if (!read.isOk) return read;
  const { text, attributes } = read.value;
  const id = createUuidV7();
  const header = input.request.headers["idempotency-key"];
  const key = Array.isArray(header) ? header[0] : header;
  if (key !== undefined && key.length > MAX_IDEMPOTENCY_KEY_LENGTH) {
    return err({
      code: "invalid_request",
      detail: `Idempotency-Key has at most ${MAX_IDEMPOTENCY_KEY_LENGTH} characters.`,
      source: { header: "Idempotency-Key" },
    });
  }
  if (key === undefined || key === "") {
    const zedToken = await writeTenantRelationships(input, { caller, attributes });
    if (!zedToken.isOk) return zedToken;
    send(input, { id, zedToken: zedToken.value });
    return ok(undefined);
  }
  const storeKey = `${caller.tenantId}:${key}`;
  const stored = state.idempotentWrites.get(storeKey);
  if (stored !== undefined) {
    if (stored.fingerprint !== text) {
      return err({
        code: "idempotency_key_reused",
        detail: "This Idempotency-Key was used for a different request.",
        source: { header: "Idempotency-Key" },
      });
    }
    if (stored.zedToken === undefined) {
      return err({
        code: "idempotency_key_in_use",
        detail: "A request with this Idempotency-Key is still running.",
        source: { header: "Idempotency-Key" },
      });
    }
    send(input, { id: stored.id, zedToken: stored.zedToken });
    return ok(undefined);
  }
  const write: IdempotentWrite = { fingerprint: text, id };
  state.idempotentWrites.set(storeKey, write);
  const written = await attempt(() => writeTenantRelationships(input, { caller, attributes }));
  // A failed write may be retried with the same key.
  if (!written.isOk) {
    state.idempotentWrites.delete(storeKey);
    return err({ code: "internal", detail: "The relationships could not be written.", cause: written.error });
  }
  if (!written.value.isOk) {
    state.idempotentWrites.delete(storeKey);
    return written.value;
  }
  write.zedToken = written.value.value;
  send(input, { id, zedToken: write.zedToken });
  return ok(undefined);
}

/** Answers `201` with the resource of the batch and the ZedToken of the write. */
function send(input: FakeRequest, written: { readonly id: string; readonly zedToken: string }): void {
  sendJson(input.response, {
    status: 201,
    headers: { "fundus-zedtoken": written.zedToken },
    body: { data: { type: "relationship-updates", id: written.id } },
  });
}

/** Checks and applies the batch of a request body; returns the ZedToken. */
async function writeTenantRelationships(
  input: FakeRequest,
  request: RelationshipsWriteInput,
): Promise<IResult<string, FakeError>> {
  const { state } = input;
  const { caller } = request;
  const read = toUpdates(request.attributes["updates"]);
  if (!read.isOk) return read;
  const updates = read.value;
  const own = checkOwnNamespace({
    namespace: state.namespace,
    types: updates.map((update) => update.relationship.resource.type),
  });
  if (!own.isOk) return own;
  const tenantLinks = updates.filter((update) => update.relationship.relation === "tenant");
  if (
    tenantLinks.some(
      ({ relationship }) =>
        relationship.subject.type !== "tenant" || relationship.subject.id !== caller.tenantId,
    )
  ) {
    return err(notHeld("A tenant relation must name the organization of the token."));
  }
  const joining = new Set(
    tenantLinks
      .filter((update) => update.operation !== "delete")
      .map(({ relationship }) => formatSubjectReference(relationship.resource)),
  );
  return serializeWrite(state, () => applyUpdates(input, { caller, updates, joining }));
}

/** Checks that the resources and subjects of a batch belong to the tenant and writes it; the ZedToken. */
async function applyUpdates(
  input: FakeRequest,
  batch: {
    readonly caller: RelationshipsWriteInput["caller"];
    readonly updates: readonly RelationshipUpdate[];
    readonly joining: ReadonlySet<string>;
  },
): Promise<IResult<string, FakeError>> {
  const { state } = input;
  const { caller, updates, joining } = batch;
  const linksLast = await checkTenantLinksDroppedLast(
    state,
    updates.filter((update) => update.operation === "delete").map((update) => update.relationship),
  );
  if (!linksLast.isOk) return linksLast;
  for (const key of joining) {
    const resource = parseObjectReference(key, { pointer: "/data/attributes/updates" });
    if (!resource.isOk) return resource;
    const owners = await readRelationships(state, {
      filter: { resourceType: resource.value.type, resourceId: resource.value.id, relation: "tenant" },
      consistency: { kind: "full" },
    });
    if (!owners.isOk) return err(spiceDbFailure(owners.error));
    if (owners.value.some((owner) => owner.subject.id !== caller.tenantId)) {
      return err(notHeld(`${key} belongs to another organization.`));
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
  if (!inTenant.isOk) return inTenant;
  const outside = others.find((_object, index) => inTenant.value[index] !== true);
  if (outside !== undefined)
    return err(notHeld(`${outside.type}:${outside.id} does not belong to the organization.`));
  const written = await writeRelationships(state, { updates });
  if (written.isOk) return written;
  if (written.error.spiceDbStatus === 409) {
    return err({ code: "conflict", detail: "A relationship to create exists already." });
  }
  return err(spiceDbFailure(written.error));
}

/** The updates of the body; `400` when they are not 1 to 1000 valid updates. */
function toUpdates(value: unknown): IResult<RelationshipUpdate[], FakeError> {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_UPDATES) {
    return err(invalid("/data/attributes/updates", `updates must hold 1 to ${MAX_UPDATES} updates.`));
  }
  const updates: RelationshipUpdate[] = [];
  for (const [index, item] of value.entries()) {
    const update = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const relationship = (
      typeof update["relationship"] === "object" && update["relationship"] !== null
        ? update["relationship"]
        : {}
    ) as Record<string, unknown>;
    const pointer = `/data/attributes/updates/${index}`;
    const operation = update["operation"];
    const relation = relationship["relation"];
    if (typeof operation !== "string" || !OPERATIONS.has(operation)) {
      return err(invalid(`${pointer}/operation`, "operation must be touch, create or delete."));
    }
    if (typeof relation !== "string" || !RELATION_PATTERN.test(relation)) {
      return err(invalid(`${pointer}/relationship/relation`, "relation must be a relation name."));
    }
    const expiresAt = relationship["expiresAt"];
    if (
      expiresAt !== undefined &&
      (typeof expiresAt !== "string" ||
        !TIMESTAMP_PATTERN.test(expiresAt) ||
        Number.isNaN(Date.parse(expiresAt)))
    ) {
      // Like the platform, a valid expiry is accepted and not applied.
      return err(
        invalid(`${pointer}/relationship/expiresAt`, "expiresAt must be a timestamp with an offset."),
      );
    }
    const resource = parseObjectReference(relationship["resource"], {
      pointer: `${pointer}/relationship/resource`,
    });
    if (!resource.isOk) return resource;
    const subject = parseSubjectReference(relationship["subject"], {
      pointer: `${pointer}/relationship/subject`,
    });
    if (!subject.isOk) return subject;
    updates.push({
      operation: operation as RelationshipUpdate["operation"],
      relationship: { resource: resource.value, relation, subject: subject.value },
    });
  }
  return ok(updates);
}

/** `400` `invalid_request` at a pointer. */
function invalid(pointer: string, detail: string): FakeError {
  return { code: "invalid_request", detail, source: { pointer } };
}

/** `403` `permission_not_held`. */
function notHeld(detail: string): FakeError {
  return { code: "permission_not_held", detail };
}
