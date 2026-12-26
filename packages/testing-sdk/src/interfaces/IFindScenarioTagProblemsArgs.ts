/**
 * What `findScenarioTagProblems` compares: the OpenAPI documents of a
 * service and its feature files.
 */
export interface IFindScenarioTagProblemsArgs {
  /** The service's `openapi/v<N>.json` documents, parsed. */
  readonly documents: readonly unknown[];
  /** The service's feature files: path (for messages) and text. */
  readonly features: readonly { readonly path: string; readonly text: string }[];
  /**
   * Tags no scenario carries yet, each listed with the reason (e.g. the issue
   * that adds the scenario); a listed tag that a scenario carries is a problem
   * too, so the list only shrinks.
   */
  readonly pending?: Readonly<Record<string, string>>;
}
