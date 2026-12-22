import type { ISourceDetail } from "./ISourceDetail.ts";

/** Props of `EditSourceForm`. */
export interface IEditSourceFormProps {
  /** The source. */
  readonly detail: ISourceDetail;
  /** Closes the dialog. */
  readonly onDone: () => void;
}
