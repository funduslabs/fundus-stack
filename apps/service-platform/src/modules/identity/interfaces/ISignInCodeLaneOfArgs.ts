import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISignInCodeLane } from "./ISignInCodeLane.ts";

/** What `signInCodeLaneOf` needs. */
export interface ISignInCodeLaneOfArgs extends Pick<ISignInCodeLane, "realm" | "email"> {
  /** The transaction of the realm. */
  readonly transaction: ITenantTransaction;
}
