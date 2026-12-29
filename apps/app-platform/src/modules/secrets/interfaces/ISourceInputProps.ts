import type { ReactNode } from "react";
import type { ISourceForm } from "./ISourceForm.ts";

/** Props of `SourceInput`. */
export interface ISourceInputProps {
  /** The state of the form. */
  readonly form: ISourceForm;
  /** The part of the source the input holds. */
  readonly field: "slug" | "name" | "configurationUrl";
  /** The label. */
  readonly label: ReactNode;
  /** Help text below the input. */
  readonly description: ReactNode;
  /** Whether it must be filled in. */
  readonly required?: boolean;
  /** Whether it cannot be changed. */
  readonly disabled?: boolean;
}
