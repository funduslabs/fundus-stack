/** One path of an OpenAPI document. */
export interface IPathTemplate {
  /** The path as the document names it, such as `/api/platform/v1/users/{id}`. */
  readonly template: string;
  /** Its segments; `undefined` where it has a parameter. */
  readonly segments: readonly (string | undefined)[];
}
