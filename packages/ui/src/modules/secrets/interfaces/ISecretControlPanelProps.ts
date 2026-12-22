import type { ReactNode } from "react";

/** Props of {@link SecretControlPanel}. */
export interface ISecretControlPanelProps {
  /** Names what the popover shows; when it changes, the first input gets the focus. */
  readonly view: string | undefined;
  /** The content of the popover. */
  readonly children: ReactNode;
}
