import type { IModuleFileCache } from "../../../interfaces/IModuleFileCache.ts";
import type { IModuleLookup } from "../../../interfaces/IModuleLookup.ts";
import type { IModuleFileRequest } from "./IModuleFileRequest.ts";

/** What the module proxy fetches from a module's server and how it answers with it. */
export interface IFetchAndAnswerArgs {
  /** The module whose server has the file. */
  readonly module: IModuleLookup["modules"][number];
  /** The tenant whose client certificate a customer module's server gets. */
  readonly tenantId: string;
  /** The file asked for. */
  readonly file: IModuleFileRequest;
  /** The media type of the file, from its extension. */
  readonly contentType: string;
  /** Whether no conditional request goes to the module's server. */
  readonly isHashed: boolean;
  /** Where the file is kept; `undefined` for a file that is not kept. */
  readonly cache: IModuleFileCache | undefined;
  /** The `Cache-Control` of the answer, one of `CACHE_CONTROL`. */
  readonly cacheControl: string;
}
