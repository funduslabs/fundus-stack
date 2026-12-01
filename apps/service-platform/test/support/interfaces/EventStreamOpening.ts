/**
 * Which principal opens an event stream, where.
 */
export interface EventStreamOpening {
  /** Alias of the principal. */
  readonly principal: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** Path with query, `{name}` interpolated. */
  readonly path: string;
}
