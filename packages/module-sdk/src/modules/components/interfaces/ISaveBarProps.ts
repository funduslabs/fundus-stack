import type { ReactNode } from "react";

/** Props of {@link SaveBar}. */
export interface ISaveBarProps {
  /** Whether there are unsaved changes; the bar slides in and out with it. */
  readonly isOpen: boolean;
  /** Whether the changes are being saved. */
  readonly isSaving?: boolean;
  /** Whether the changes cannot be saved as they are, e.g. while a required field is empty. */
  readonly isSaveDisabled?: boolean;
  /** The `id` of the form the save button submits; without it, pass `onSave`. */
  readonly form?: string;
  /** Saves the changes, for a page without a form. */
  readonly onSave?: () => void;
  /** Goes back to what was last saved. */
  readonly onDiscard: () => void;
  /** What the bar says; "You have unsaved changes." in the page's language by default. */
  readonly children?: ReactNode;
}
