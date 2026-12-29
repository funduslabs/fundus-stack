import type { ReactNode } from "react";
/** Props of `SecuritySwitch`. */
export interface ISecuritySwitchProps {
  /** The label of the setting. */
  readonly label: ReactNode;
  /** What the setting does. */
  readonly description: ReactNode;
  /** Why the platform refused it, if it did. */
  readonly error?: string | undefined;
  /** Whether it is on. */
  readonly isChecked: boolean;
  /** Whether the user may change it. */
  readonly canEdit: boolean;
  /** Takes the new value. */
  readonly onChange: (isChecked: boolean) => void;
}
