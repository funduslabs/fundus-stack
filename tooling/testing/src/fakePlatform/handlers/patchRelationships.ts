import { readRelationships, writeRelationships, type RelationshipUpdate } from "@funduslabs/authz";
import { FundusError } from "@funduslabs/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { formatSubjectReference } from "../mappers/formatSubjectReference.ts";
import { parseObjectReference } from "../mappers/parseObjectReference.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { assertOwnNamespace } from "../services/assertOwnNamespace.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { readJsonBody } from "../services/readJsonBody.ts";
import { requireProductCaller } from "../services/requireProductCaller.ts";

/** Most updates of one batch. */
const MAX_UPDATES = 1000;

/** The operations of an update. */
const OPERATIONS: ReadonlySet<string> = new Set(["touch", "create", "delete"]);

/** A relation name. */
const RELATION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * `PATCH /api/platform/v1/authz/relationships` (ADR G-0012 §6.3, §6.5): the
 * product applies a batch of `touch`, `create` and `delete` updates
 * atomically, only to resources of its namespace and only in its token's
 * tenant: a `tenant` relation must name that tenant, a resource that joins
 * a tenant in the batch must not belong to another, every other resource
 * and subject must belong to the tenant (`403`). A `create` of an existing
 * relationship fails the batch (`409`). `204` with `Fundus-ZedToken`.
 */
export async function patchRelationships(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  requireProductCaller(caller);
  const { state } = input;
  const updates = toUpdates((await readJsonBody(input.request))["updates"]);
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
  for (const key of joining) {
    const resource = parseObjectReference(key, "/updates");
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
  let zedToken: string;
  try {
    zedToken = await writeRelationships(state, { updates });
  } catch (error) {
    if (error instanceof Error && "spiceDbStatus" in error && error.spiceDbStatus === 409) {
      throw new FundusError("conflict", "A relationship to create exists already.", { status: 409 });
    }
    throw error;
  }
  input.response.writeHead(204, { "fundus-zedtoken": zedToken }).end();
}

/** The updates of the body; `400` when they are not 1 to 1000 valid updates. */
function toUpdates(value: unknown): RelationshipUpdate[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_UPDATES) {
    throw new FundusError("bad_request", `updates must hold 1 to ${MAX_UPDATES} updates.`, {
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
    return {
      operation: operation as RelationshipUpdate["operation"],
      relationship: {
        resource: parseObjectReference(relationship["resource"], `/updates/${index}/relationship/resource`),
        relation,
        subject: parseSubjectReference(relationship["subject"], `/updates/${index}/relationship/subject`),
      },
    };
  });
}

/** `400` `bad_request` at a pointer. */
function invalid(pointer: string, detail: string): FundusError {
  return new FundusError("bad_request", detail, { status: 400, details: { source: { pointer } } });
}

/** `403` `permission_not_held`. */
function notHeld(detail: string): FundusError {
  return new FundusError("permission_not_held", detail, { status: 403 });
}
