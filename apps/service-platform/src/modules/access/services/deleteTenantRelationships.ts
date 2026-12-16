import {
  readRelationships,
  readSchema,
  writeRelationships,
  type StoredRelationship,
} from "@fundusstack/authz";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { TenantRelationshipsInput } from "../interfaces/TenantRelationshipsInput.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";

/** Definitions of the base schema without a relation `tenant`: their objects belong to no tenant. */
const SHARED_DEFINITIONS: ReadonlySet<string> = new Set([
  "tenant",
  "product",
  "product_namespace",
  "operator",
  "installation",
]);

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/**
 * Deletes every relationship of a tenant for good, for its final deletion:
 * those of the tenant itself, and those whose resource or subject is an
 * object of it. An object is the tenant's when its relation `tenant` names
 * the tenant and no other one, or when it is one of `objects`; relationships
 * of what tenants share (a product, the service account of a service, a
 * wildcard) stay unless the other side is the tenant's. The `tenant`
 * relationships are deleted last, so a run that fails half-way finds the same
 * objects again. Throws when a call of SpiceDB fails, so the rows of the
 * tenant are never deleted over relationships that stayed.
 */
export async function deleteTenantRelationships(
  context: ApplicationContext,
  input: TenantRelationshipsInput,
): Promise<void> {
  const { tenantId } = input;
  const types = definitionNamesOf(unwrapSpiceDb(await readSchema(context)));
  const owned = new Set([
    `tenant:${tenantId}`,
    ...input.objects.map((object) => `${object.type}:${object.id}`),
  ]);
  const links: StoredRelationship[] = [];
  for (const type of types.filter((name) => !SHARED_DEFINITIONS.has(name))) {
    const tenants = unwrapSpiceDb(
      await readRelationships(context, {
        filter: { resourceType: type, relation: "tenant" },
        consistency: { kind: "full" },
      }),
    );
    const ofOthers = new Set(
      tenants.filter((link) => link.subject.id !== tenantId).map((link) => link.resource.id),
    );
    for (const link of tenants.filter((candidate) => candidate.subject.id === tenantId)) {
      links.push(link);
      if (!ofOthers.has(link.resource.id)) owned.add(`${type}:${link.resource.id}`);
    }
  }
  for (const type of types) {
    const relationships = unwrapSpiceDb(
      await readRelationships(context, { filter: { resourceType: type }, consistency: { kind: "full" } }),
    );
    await deleteBatches(
      context,
      relationships.filter(
        ({ resource, relation, subject }) =>
          !(relation === "tenant" && subject.type === "tenant") &&
          (owned.has(`${resource.type}:${resource.id}`) || owned.has(`${subject.type}:${subject.id}`)),
      ),
    );
  }
  await deleteBatches(context, links);
}

/** Deletes the relationships in writes SpiceDB accepts. */
async function deleteBatches(
  context: ApplicationContext,
  relationships: readonly StoredRelationship[],
): Promise<void> {
  for (let start = 0; start < relationships.length; start += BATCH_SIZE) {
    unwrapSpiceDb(
      await writeRelationships(context, {
        updates: relationships
          .slice(start, start + BATCH_SIZE)
          .map((relationship) => ({ operation: "delete" as const, relationship })),
      }),
    );
  }
}
