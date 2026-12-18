/** The path templates of the OpenAPI documents of the services the gateway forwards to. */
export interface IPathTemplates {
  /**
   * The template of the document at `documentUrl` that a path matches, the
   * most specific one; `undefined` when none does or the document cannot be
   * read. It never fails.
   */
  readonly templateOf: (input: {
    readonly documentUrl: string;
    readonly path: string;
  }) => Promise<string | undefined>;
}
