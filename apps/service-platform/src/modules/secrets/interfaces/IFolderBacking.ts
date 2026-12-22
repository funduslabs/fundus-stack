import type { ISecretFolder } from "./ISecretFolder.ts";

/** What backs a new folder: a source and a path in it, or the internal store. */
export type IFolderBacking = Pick<ISecretFolder, "sourceId" | "sourcePath">;
