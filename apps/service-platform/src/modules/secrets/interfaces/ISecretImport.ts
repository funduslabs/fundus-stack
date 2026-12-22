import type { z } from "zod";
import type { secretImportMetaSchema } from "../schemas/secretImportMetaSchema.ts";
import type { ISecretFolder } from "./ISecretFolder.ts";

/** A folder and what an import did in it. */
export interface ISecretImport {
  /** The folder. */
  readonly folder: ISecretFolder;
  /** The names that were created, replaced and left alone. */
  readonly names: z.infer<typeof secretImportMetaSchema>;
}
