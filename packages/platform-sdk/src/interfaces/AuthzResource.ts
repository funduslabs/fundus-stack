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
  /**
   * 1 to 500 checks; one `allowed` per check, in order. `POST /authz/evaluations`,
   * or `POST /authz/subject-evaluations` when a check names a `subject`, which
   * needs `platform.check_access`, also for the caller itself.
   */
  readonly evaluate: (input: EvaluateInput) => Promise<readonly boolean[]>;
  /** One check, asked as `evaluate` asks. */
  readonly check: (input: CheckInput) => Promise<boolean>;
  /**
   * Every id the subject has the permission on, page by page: `GET /authz/resources`
   * for the caller, `GET /authz/subject-resources` with a `subject`.
   */
  readonly listResources: (input: ListResourcesInput) => AsyncIterable<string>;
  /** `GET /authz/relationships`: every matching relationship, page by page. */
  readonly listRelationships: (input?: ListRelationshipsInput) => AsyncIterable<Relationship>;
  /** `POST /authz/relationship-updates`: an atomic batch in the service's namespace, with its own JWT. */
  readonly updateRelationships: (input: UpdateRelationshipsInput) => Promise<RelationshipsWritten>;
  /** `DELETE /authz/relationships`: every relationship matching the filter, with the service's own JWT. */
  readonly deleteRelationships: (input: DeleteRelationshipsInput) => Promise<RelationshipsWritten>;
}
