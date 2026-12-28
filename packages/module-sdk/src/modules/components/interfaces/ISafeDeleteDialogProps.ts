import type { ComponentProps, ReactNode } from "react";
import type { AlertDialogContent } from "../components/AlertDialog.tsx";

/** Props of {@link SafeDeleteDialog}. */
export interface ISafeDeleteDialogProps extends Pick<
  ComponentProps<typeof AlertDialogContent>,
  "onOpenAutoFocus" | "onCloseAutoFocus"
> {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Opens or closes the dialog. */
  readonly onOpenChange: (open: boolean) => void;
  /** The question, e.g. "Delete Auditor?". */
  readonly title: ReactNode;
  /** What is lost with the deletion. */
  readonly description: ReactNode;
  /**
   * What the user must type before they can delete, usually the name of what
   * is deleted. Without it the dialog only asks, for deletions that affect nobody.
   */
  readonly word?: string | undefined;
  /** The label of the button that deletes; "Delete" by default. */
  readonly confirmLabel?: string | undefined;
  /** Deletes; the dialog closes at once. */
  readonly onConfirm: () => void;
}
