import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "./IRequestContext.ts";

/** How `idempotency()` treats the requests of an operation. */
export interface IIdempotencyArgs {
  /** `response` (default): a retry gets the stored response. `conflict`: none is stored and a retry is `409`. */
  readonly replay?: "response" | "conflict";
  /** The key for the fingerprint of a request whose body carries a secret, so no plain hash of it is stored. */
  readonly fingerprintKeyOf?: (context: IRequestContext) => Promise<IResult<string, IRequestError>>;
}
