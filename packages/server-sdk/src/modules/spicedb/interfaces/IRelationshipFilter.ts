/**
 * Selects relationships to delete: every relationship of a resource type,
 * optionally narrowed to one resource (or the ids with a prefix), relation
 * and subject.
 */
export interface IRelationshipFilter {
  /** Object type of the resources. */
  readonly resourceType: string;
  /** Only this resource. */
  readonly resourceId?: string;
  /** Only the resources whose id starts with this; not together with `resourceId`. */
  readonly resourceIdPrefix?: string;
  /** Only this relation. */
  readonly relation?: string;
  /** Only relationships with this subject (type, optionally id and relation). */
  readonly subject?: {
    /** Object type of the subject. */
    readonly type: string;
    /** Only this subject object. */
    readonly id?: string;
    /** Only this relation of the subject. */
    readonly relation?: string;
  };
}
