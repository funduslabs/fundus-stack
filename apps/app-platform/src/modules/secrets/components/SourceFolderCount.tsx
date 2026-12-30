import { SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretFolders } from "../hooks/useSecretFolders.ts";
import type { ISourceStatusProps } from "../interfaces/ISourceStatusProps.ts";
import { foldersOfSource } from "../services/foldersOfSource.ts";

/**
 * How many folders a secret source backs.
 *
 * @param props The id of the source.
 * @returns The number, its placeholder while the folders are read, or a dash when they could not be read.
 */
export function SourceFolderCount({ sourceId }: ISourceStatusProps): JSX.Element {
  const folders = useSecretFolders();
  if (folders.isPending) return <SkeletonValue shape="number" />;
  return <>{folders.data === undefined ? "–" : foldersOfSource(folders.data, sourceId).length}</>;
}
