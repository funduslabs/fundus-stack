import type { ReactNode } from "react";

/** Props of `FormDialog`. */
export interface IFormDialogProps {
  /** Whether the dialog is shown. */
  readonly isShown: boolean;
  /** Called when the dialog opens or closes. */
  readonly onOpenChange: (isShown: boolean) => void;
  /** The heading. */
  readonly title: ReactNode;
  /** What the form does. */
  readonly description: ReactNode;
  /** The width; `md` by default. */
  readonly size?: "md" | "lg";
  /** The form; it starts afresh each time the dialog opens. */
  readonly children: ReactNode;
}
