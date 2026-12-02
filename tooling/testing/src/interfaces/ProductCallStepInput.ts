import type { ApiCallRecorder } from "../apiCoverage/interfaces/ApiCallRecorder.ts";

/**
 * A call of the product through the fake platform's proxy.
 */
export interface ProductCallStepInput {
  /** The name of the calling principal. */
  readonly name: string;
  /** HTTP method. */
  readonly method: string;
  /** Path below `/api/<slug>`, with `{name}` placeholders. */
  readonly path: string;
  /** The product the step names; must be the one under test. */
  readonly product: string;
  /** JSON body with `{name}` placeholders. */
  readonly body?: string;
  /** Name of an application acting for the principal. */
  readonly application?: string;
  /** Records the call for the API coverage gate. */
  readonly recordApiCall?: ApiCallRecorder;
}
