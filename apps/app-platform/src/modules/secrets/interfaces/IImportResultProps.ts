import type { IImportResult } from "./IImportResult.ts";

/** Props of `ImportResult`. */
export interface IImportResultProps {
  /** What became of each name. */
  readonly result: IImportResult;
  /** Closes the dialog. */
  readonly onDone: () => void;
}
