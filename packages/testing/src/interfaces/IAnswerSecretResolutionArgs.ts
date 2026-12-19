import type { IFakeSecretResolution } from "./IFakeSecretResolution.ts";

/** One request to `POST /secret-resolutions` of the fake secret provider and what it is answered from. */
export interface IAnswerSecretResolutionArgs {
  /** The `Authorization` header of the request, if any. */
  readonly authorization: string | undefined;
  /** The raw request body, which names the secret reference. */
  readonly text: string;
  /** The stored secrets, keyed by the JSON of `[tenantId, reference]`. */
  readonly secrets: ReadonlyMap<string, string>;
  /** Called with every authenticated, well-formed request, before the lookup. */
  readonly recordResolution: (resolution: IFakeSecretResolution) => void;
}
