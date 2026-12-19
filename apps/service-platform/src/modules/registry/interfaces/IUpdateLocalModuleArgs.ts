import type { ILocalModulesUpdateDocument } from "./ILocalModulesUpdateDocument.ts";

/**
 * What `PATCH /auth/local-modules/{id}` asks for.
 */
export interface IUpdateLocalModuleArgs {
  /** Id of the local module in the path. */
  readonly localModuleId: string;
  /** The update document. */
  readonly document: ILocalModulesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
