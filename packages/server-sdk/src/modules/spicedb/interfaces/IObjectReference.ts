/**
 * A SpiceDB object, such as `team:tem_123`.
 */
export interface IObjectReference {
  /** Object type of the schema, e.g. `team`, or `<namespace>/<type>` for a product. */
  readonly type: string;
  /** Globally unique id of the object (`createUuidV7`), never a per-tenant sequence. */
  readonly id: string;
}
