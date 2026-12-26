/**
 * A parsed media type.
 */
export interface IMediaType {
  /** Type and subtype, lower-cased, e.g. `application/vnd.api+json`. */
  readonly essence: string;
  /** Names of its parameters, lower-cased, e.g. `["ext"]`. */
  readonly parameters: readonly string[];
}
