/**
 * A JSON:API resource object, as mappers produce it.
 */
export interface JsonApiResource {
  /** Resource type, plural kebab-case, e.g. `service-accounts`. */
  readonly type: string;
  /** Prefixed id, e.g. `usr_…`. */
  readonly id: string;
  /** The resource's attributes, camelCase members. */
  readonly attributes?: Readonly<Record<string, unknown>>;
  /** Relationships by name. */
  readonly relationships?: Readonly<Record<string, unknown>>;
  /** Links of the resource, e.g. `self`. */
  readonly links?: Readonly<Record<string, unknown>>;
  /** Non-standard information about the resource. */
  readonly meta?: Readonly<Record<string, unknown>>;
}
