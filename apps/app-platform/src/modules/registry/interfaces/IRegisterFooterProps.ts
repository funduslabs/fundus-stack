/** Props of `RegisterFooter`. */
export interface IRegisterFooterProps {
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Called when the user cancels. */
  readonly onCancel: () => void;
}
