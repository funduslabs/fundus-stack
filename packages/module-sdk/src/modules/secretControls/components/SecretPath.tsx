import type { JSX } from "react";
import { cn } from "../../components/services/cn.ts";
import type { ISecretPathProps } from "../interfaces/ISecretPathProps.ts";
import { secretFolderPrefix } from "../services/secretFolderPrefix.ts";

/**
 * The path of a secret: the folder in grey, then the name in bold.
 *
 * @param props See {@link ISecretPathProps}.
 * @returns The path, cut off at the end when it is too long.
 */
export function SecretPath({ path, name, isMuted = false, className }: ISecretPathProps): JSX.Element {
  return (
    <span data-slot="secret-path" className={cn("min-w-0 truncate font-mono", className)}>
      <span className="text-fg-muted">{secretFolderPrefix(path)}</span>
      <span className={cn(isMuted ? "text-fg-muted" : "font-semibold text-fg")}>{name}</span>
    </span>
  );
}
