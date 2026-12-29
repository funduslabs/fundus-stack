/** Who asks the person something on this page; one at a time. */
export interface IQuestionQueue {
  /** Tells `listener` whenever another question has its turn; returns the function that stops it. */
  readonly subscribe: (listener: () => void) => () => void;
  /** The id of the question that has its turn, if any. */
  readonly current: () => string | undefined;
  /** Adds a question at the end, or before every other one; returns the function that removes it. */
  readonly enter: (id: string, isFirst: boolean) => () => void;
}
