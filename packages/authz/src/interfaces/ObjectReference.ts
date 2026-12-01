/**
 * A SpiceDB object, such as `team:tem_123`.
 */
export interface ObjectReference {
  /** Object type of the schema, e.g. `team`, or `<namespace>/<type>` for a product. */
  readonly type: string;
  /** Globally unique id of the object (`createId`), never a per-tenant sequence. */
  readonly id: string;
}
