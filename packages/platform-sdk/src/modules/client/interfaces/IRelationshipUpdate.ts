import type { components } from "../../../generated/v1.ts";

/** One update of `authz.updateRelationships`: `touch`, `create` or `delete` a relationship. */
export type IRelationshipUpdate = components extends { schemas: { RelationshipUpdate: infer TUpdate } }
  ? TUpdate
  : never;
