import type { LocalModulesUpdateDocument } from "./LocalModulesUpdateDocument.ts";

/**
 * What `PATCH /auth/local-modules/{id}` asks for.
 */
export interface UpdateLocalModuleInput {
  /** Id of the local module in the path. */
  readonly localModuleId: string;
  /** The update document. */
  readonly document: LocalModulesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
