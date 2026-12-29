/** What `expectRecordingMarks` checks the page against. */
export interface IExpectRecordingMarksArgs {
  /**
   * The contents of the module's translation files (`locales/<language>/*.json`)
   * in every language the page shows: a readable text must be one of them.
   */
  readonly translations: readonly object[];
  /** Values of the mocked API and texts a person typed: names of people, teams, servers, roles and tools. */
  readonly values: readonly string[];
}
