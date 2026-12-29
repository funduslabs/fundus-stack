import type { ReactNode } from "react";
import type { UseMutationResult } from "@tanstack/react-query";

/** Props of `DeleteDialog`. */
export interface IDeleteDialogProps {
  /** Whether the dialog is shown. */
  readonly isShown: boolean;
  /** Called when the dialog closes. */
  readonly onOpenChange: (isShown: boolean) => void;
  /** The question. */
  readonly title: ReactNode;
  /** What the deletion does. */
  readonly description: ReactNode;
  /** The label of the button that deletes. */
  readonly confirm: ReactNode;
  /** The deletion. */
  readonly deletion: UseMutationResult<void, Error, void>;
  /** Called once it is deleted. */
  readonly onDeleted: () => void;
}
