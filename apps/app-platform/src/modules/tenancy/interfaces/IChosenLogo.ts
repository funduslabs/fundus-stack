/** A file of the user's device as a logo: ready to be shown and uploaded, or with what is wrong with it. */
export interface IChosenLogo {
  /** The image as a data URL; absent when there is a problem. */
  readonly url?: string | undefined;
  /** Whether it was drawn from an SVG. */
  readonly isFromSvg: boolean;
  /** The text that says why the file is not taken. */
  readonly problem?: "logoWrongType" | "logoTooLarge" | "logoUndrawable" | undefined;
}
