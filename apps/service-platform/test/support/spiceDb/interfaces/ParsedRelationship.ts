/**
 * A relationship as the service's outbox stores it.
 */
export interface ParsedRelationship {
  /** The resource. */
  readonly resource: { readonly type: string; readonly id: string };
  /** The relation. */
  readonly relation: string;
  /** The subject. */
  readonly subject: { readonly type: string; readonly id: string; readonly relation?: string };
}
