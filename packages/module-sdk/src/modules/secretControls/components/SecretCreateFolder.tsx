import type { JSX } from "react";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretCreateFolderProps } from "../interfaces/ISecretCreateFolderProps.ts";

/**
 * Says in which folder a `SecretCreateForm` creates the secret.
 *
 * @param props See {@link ISecretCreateFolderProps}.
 * @returns The line, or nothing when the product asks for the folder itself.
 */
export function SecretCreateFolder({ path }: ISecretCreateFolderProps): JSX.Element | null {
  const t = useUiTranslation();
  if (path === undefined) return null;
  return (
    <p className="text-sm text-fg-muted">
      {t.fixed("secretCreateForm.folder")} <span className="font-mono text-fg">{path}</span>
    </p>
  );
}
