import type { JSX } from "react";
import { useImportEnv } from "../hooks/useImportEnv.ts";
import type { IImportEnvProps } from "../interfaces/IImportEnvProps.ts";
import { ImportEnvForm } from "./ImportEnvForm.tsx";
import { ImportResult } from "./ImportResult.tsx";

/**
 * The form of an import and, after it, what became of each name. With the
 * form goes the content of the file.
 *
 * @param props The folder and what closes the dialog.
 * @returns The form or the result.
 */
export function ImportEnv({ folderId, onDone }: IImportEnvProps): JSX.Element {
  const envImport = useImportEnv(folderId);
  if (envImport.result !== undefined) return <ImportResult result={envImport.result} onDone={onDone} />;
  return <ImportEnvForm envImport={envImport} onCancel={onDone} />;
}
