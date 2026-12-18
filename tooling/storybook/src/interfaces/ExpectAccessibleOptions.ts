/** What `expectAccessible` checks. */
export interface ExpectAccessibleOptions {
  /**
   * `"page"` (the default) for a story of a route or screen, which needs a
   * main landmark and a level-1 heading; `"component"` for a story of a
   * component, which is checked without those two rules.
   */
  readonly scope?: "page" | "component";
}
