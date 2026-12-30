/** What a `Field` remembers to decide when it shows a problem or an error. */
export interface IFieldCheckState {
  /** The submissions of the form it has seen. */
  readonly submitCount: number | undefined;
  /** Whether it had an `error` last. */
  readonly hasError: boolean;
  /** Whether the user has typed in it. */
  readonly isEdited: boolean;
  /** Whether it shows the problem of its entry. */
  readonly isProblemShown: boolean;
  /** Whether the user changed the entry the `error` was about. */
  readonly isErrorOutdated: boolean;
}
