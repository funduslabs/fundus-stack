/**
 * The parts of an OpenAPI 3.1 document the coverage gate reads: paths with
 * their operations, and the shared components that `$ref`s point to.
 */
export interface IOpenApiDocument {
  /** Path items by path template. */
  readonly paths?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  /** Security requirements of every operation that states none. */
  readonly security?: readonly Readonly<Record<string, unknown>>[];
  /** Shared components by kind (`responses`, `schemas`, …) and name. */
  readonly components?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}
