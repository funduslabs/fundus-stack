import type { ISupportRequest } from "../../../interfaces/ISupportRequest.ts";
import type { ISupportTarget } from "./ISupportTarget.ts";

/** The arguments of `supportHrefOf`. */
export interface ISupportHrefOfArgs {
  /** Where the help is. */
  readonly target: Exclude<ISupportTarget, { readonly kind: "none" }>;
  /** What the request starts with. */
  readonly request: ISupportRequest;
}
