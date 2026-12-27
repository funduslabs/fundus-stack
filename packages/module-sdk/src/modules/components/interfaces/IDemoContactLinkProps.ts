/** Props of {@link DemoContactLink}. */
export interface IDemoContactLinkProps {
  /** Where the link leads, a web page or a `mailto:` address. */
  readonly url: string;
  /** Called when somebody opens the link. */
  readonly onOpen?: (() => void) | undefined;
  /** The size of the button. */
  readonly size: "sm" | "md";
}
