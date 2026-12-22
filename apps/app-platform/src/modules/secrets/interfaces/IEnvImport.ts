import type { IEnvFile } from "./IEnvFile.ts";
import type { IImportResult } from "./IImportResult.ts";

/** The import of a `.env` file. */
export interface IEnvImport {
  /** What became of each name, once the file is imported. */
  readonly result: IImportResult | undefined;
  /** Whether the file is being imported. */
  readonly isPending: boolean;
  /** Why nothing was imported. */
  readonly error: Error | null;
  /** Imports a file. */
  readonly start: (file: IEnvFile) => void;
}
