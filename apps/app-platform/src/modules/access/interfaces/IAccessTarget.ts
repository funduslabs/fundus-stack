/** A role or permission by its id and name. */
export interface IAccessTarget {
  /** Its id. */
  readonly id: string;
  /** Its name in the page's language, or its id. */
  readonly name: string;
}
