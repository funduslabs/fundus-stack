import type { JSX } from "react";
import type { IClientCredentialNameProps } from "../interfaces/IClientCredentialNameProps.ts";

/**
 * A client credential's name above its id.
 *
 * @param props The credential.
 * @returns The cell's content.
 */
export function ClientCredentialName({ credential }: IClientCredentialNameProps): JSX.Element {
  return (
    <span className="flex flex-col">
      <span className="font-medium">{credential.name}</span>
      <span className="font-mono text-xs text-fg-muted">{credential.id}</span>
    </span>
  );
}
