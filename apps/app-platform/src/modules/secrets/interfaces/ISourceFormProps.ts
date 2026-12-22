import type { ISourceForm } from "./ISourceForm.ts";

/** Props of the form of a secret source. */
export interface ISourceFormProps {
  /** The state of the form. */
  readonly form: ISourceForm;
  /** Whether the source exists already, so its slug is fixed. */
  readonly isExisting: boolean;
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
