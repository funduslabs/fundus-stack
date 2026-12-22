import type { InferSelectModel } from "drizzle-orm";
import type { secretsFolderGrant } from "../tables/secretsFolderGrant.ts";

/** A right given on a folder, as stored. */
export interface ISecretFolderGrant extends InferSelectModel<typeof secretsFolderGrant> {}
