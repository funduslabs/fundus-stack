import type { ISourceForm } from "./ISourceForm.ts";

/** Props of `SourceInput`. */
export interface ISourceInputProps {
  /** The state of the form. */
  readonly form: ISourceForm;
  /** The part of the source the input holds. */
  readonly field: "slug" | "name" | "url" | "configurationUrl";
  /** The label. */
  readonly label: string;
  /** Help text below the input. */
  readonly description: string;
  /** Whether it must be filled in. */
  readonly required?: boolean;
  /** Whether it cannot be changed. */
  readonly disabled?: boolean;
}
