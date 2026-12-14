import type { CheckInput } from "./CheckInput.ts";
import type { DeleteRelationshipsInput } from "./DeleteRelationshipsInput.ts";
import type { EvaluateInput } from "./EvaluateInput.ts";
import type { ListRelationshipsInput } from "./ListRelationshipsInput.ts";
import type { ListResourcesInput } from "./ListResourcesInput.ts";
import type { Relationship } from "./Relationship.ts";
import type { RelationshipsWritten } from "./RelationshipsWritten.ts";
import type { UpdateRelationshipsInput } from "./UpdateRelationshipsInput.ts";

/** The platform's authorisation API, `/api/platform/v1/authz` (ADR G-0012 §6). */
export interface AuthzResource {
  /** `POST /authz/evaluations`: 1 to 500 checks; one `allowed` per check, in order. */
  readonly evaluate: (input: EvaluateInput) => Promise<readonly boolean[]>;
  /** One check through `POST /authz/evaluations`. */
  readonly check: (input: CheckInput) => Promise<boolean>;
  /** `GET /authz/resources`: every id the subject has the permission on, page by page. */
  readonly listResources: (input: ListResourcesInput) => AsyncIterable<string>;
  /** `GET /authz/relationships`: every matching relationship, page by page. */
  readonly listRelationships: (input?: ListRelationshipsInput) => AsyncIterable<Relationship>;
  /** `POST /authz/relationship-updates`: an atomic batch in the product's namespace. */
  readonly updateRelationships: (input: UpdateRelationshipsInput) => Promise<RelationshipsWritten>;
  /** `DELETE /authz/relationships`: every relationship matching the filter. */
  readonly deleteRelationships: (input: DeleteRelationshipsInput) => Promise<RelationshipsWritten>;
}
