import type { IButtonProps } from "@fundusstack/module-sdk/components";
import type { ReactNode } from "react";

/** Props of `ConfirmButton`. */
export interface IConfirmButtonProps {
  /** The button that opens the confirmation. */
  readonly children: ReactNode;
  /** The question of the confirmation. */
  readonly title: ReactNode;
  /** What the action does. */
  readonly description: ReactNode;
  /** The label of the confirming action. */
  readonly confirm: ReactNode;
  /** Runs the action once the user confirmed. */
  readonly onConfirm: () => void;
  /** The variant of the button. */
  readonly variant?: IButtonProps["variant"];
  /** The size of the button. */
  readonly size?: IButtonProps["size"];
  /** Whether the button is disabled. */
  readonly disabled?: boolean;
  /** `danger` for actions that cannot be undone. */
  readonly tone?: "primary" | "danger";
  /** Accessible name of the button when its text alone is ambiguous (one per row). */
  readonly "aria-label"?: string;
}
