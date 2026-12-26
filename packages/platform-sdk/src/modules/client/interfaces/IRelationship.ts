import type { components } from "../../../generated/v1.ts";

/** A relationship of the authorisation API: `resource`, `relation`, `subject`, optional `expiresAt`. */
export type IRelationship = components extends { schemas: { Relationship: infer TRelationship } }
  ? TRelationship
  : never;
