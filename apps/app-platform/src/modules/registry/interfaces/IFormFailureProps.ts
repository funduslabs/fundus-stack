/** Props of `FormFailure`. */
export interface IFormFailureProps {
  /** What failed. */
  readonly title: string;
  /** Why, in the page's language; nothing is shown without it. */
  readonly failure: string | undefined;
}
