import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IPlatformTransport } from "./IPlatformTransport.ts";
import type { ISecretObject } from "./ISecretObject.ts";

/** An object to save together with the bindings of the secrets it references (`secretBinder.save`). */
export interface ISaveSecretObjectArgs<TValue, TError> extends ISecretObject {
  /** Every `secret://…` of the object as it will be saved, over all its fields; repeats are fine. */
  readonly references: readonly string[];
  /** The transport that acts for the user who saves: `credentials.exchange(receivedJwt)`. The user needs `use` on each newly referenced secret. */
  readonly user: IPlatformTransport;
  /** Saves the object, in one transaction of the service. It runs only once every secret is bound. */
  readonly save: () => Promise<IResult<TValue, TError>>;
}
