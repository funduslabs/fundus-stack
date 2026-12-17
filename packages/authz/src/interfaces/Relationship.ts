import type { ObjectReference } from "./ObjectReference.ts";
import type { SubjectReference } from "./SubjectReference.ts";

/**
 * One SpiceDB relationship: `resource#relation@subject`.
 */
export interface Relationship {
  /** The resource, e.g. `team:tem_123`. */
  readonly resource: ObjectReference;
  /** The relation of the resource, e.g. `member`. */
  readonly relation: string;
  /** The subject, e.g. `user:usr_456`. */
  readonly subject: SubjectReference;
  /** When the relationship expires (RFC 3339); only for a relation declared `with expiration`. */
  readonly expiresAt?: string;
}
