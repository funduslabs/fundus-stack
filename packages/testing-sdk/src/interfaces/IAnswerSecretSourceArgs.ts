import type { IFakeSecretResolution } from "./IFakeSecretResolution.ts";
import type { IFakeStoredSecret } from "./IFakeStoredSecret.ts";

/** One request to the fake secret source and what it is answered from. */
export interface IAnswerSecretSourceArgs {
  /** The method of the request. */
  readonly method: string;
  /** The path and query of the request. */
  readonly target: string;
  /** The `Authorization` header of the request, if any. */
  readonly authorization: string | undefined;
  /** The raw request body. */
  readonly text: string;
  /** The URL of the source: the `aud` its tokens must have. */
  readonly audience: string;
  /** Whether the source can serve. */
  readonly isAvailable: boolean;
  /** The secrets by tenant id, then by full path such as `/payments/db/DB_PASSWORD`. */
  readonly secrets: ReadonlyMap<string, ReadonlyMap<string, IFakeStoredSecret>>;
  /** Called with every entry of an authenticated, well-formed resolution, before the lookup. */
  readonly recordResolution: (resolution: IFakeSecretResolution) => void;
}
