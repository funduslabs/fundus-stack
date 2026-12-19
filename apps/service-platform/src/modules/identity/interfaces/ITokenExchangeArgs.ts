import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * The transaction of a code exchange or refresh, with its request.
 */
export interface ITokenExchangeArgs<TInput> {
  /** The request. */
  readonly context: IRequestContext;
  /** The tenant's transaction. */
  readonly transaction: ITenantTransaction;
  /** The application and the form body. */
  readonly input: TInput;
  /** When the exchange happens. */
  readonly at: Date;
}
