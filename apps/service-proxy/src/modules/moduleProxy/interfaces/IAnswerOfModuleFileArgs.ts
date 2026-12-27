import type { IncomingMessage } from "node:http";
import type { IModuleFileCache } from "../../../interfaces/IModuleFileCache.ts";
import type { IModuleFileKey } from "../../../interfaces/IModuleFileKey.ts";

/** The arguments of `answerOfModuleFile`. */
export interface IAnswerOfModuleFileArgs {
  /** The answer of the module's server. */
  readonly upstream: IncomingMessage;
  /** `GET` or `HEAD`. */
  readonly method: string;
  /** The media type of the file, from its extension. */
  readonly contentType: string;
  /** The tenant, module and path of the file. */
  readonly key: IModuleFileKey;
  /** Where a file with a content hash in its name is kept; `undefined` for a file that is not kept. */
  readonly cache: IModuleFileCache | undefined;
  /** The `Cache-Control` of the answer, one of `CACHE_CONTROL`. */
  readonly cacheControl: string;
  /** How long the module's server may stay silent while it sends the file. */
  readonly idleTimeoutMs: number;
}
