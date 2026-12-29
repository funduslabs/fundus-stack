import type { IEnvImport } from "./IEnvImport.ts";

/** Props of `ImportEnvForm` and `ImportEnvFooter`. */
export interface IImportEnvFormProps {
  /** The import. */
  readonly envImport: IEnvImport;
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
