import type { IObjectReference } from "./IObjectReference.ts";
import type { ISubjectReference } from "./ISubjectReference.ts";

/**
 * One SpiceDB relationship: `resource#relation@subject`.
 */
export interface IRelationship {
  /** The resource, e.g. `team:tem_123`. */
  readonly resource: IObjectReference;
  /** The relation of the resource, e.g. `member`. */
  readonly relation: string;
  /** The subject, e.g. `user:usr_456`. */
  readonly subject: ISubjectReference;
  /** When the relationship expires (RFC 3339); only for a relation declared `with expiration`. */
  readonly expiresAt?: string;
}
