/**
 * Selects relationships to read; at least one member must be set.
 */
export interface IReadRelationshipsFilter {
  /** Object type of the resources. */
  readonly resourceType?: string;
  /** Only this resource. */
  readonly resourceId?: string;
  /** Only the resources whose id starts with this; not together with `resourceId`. */
  readonly resourceIdPrefix?: string;
  /** Only this relation. */
  readonly relation?: string;
  /** Only relationships with this subject. */
  readonly subject?: {
    /** Object type of the subject. */
    readonly type: string;
    /** Only this subject object. */
    readonly id?: string;
    /** Only this relation of the subject. */
    readonly relation?: string;
  };
}
