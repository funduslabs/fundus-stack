import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreatePlatformClientArgs } from "./ICreatePlatformClientArgs.ts";
import type { ISecretObject } from "./ISecretObject.ts";
import type { IServiceCredentials } from "./IServiceCredentials.ts";

/** How to create the helper that binds the secrets of a service's objects (`createSecretBinder`). */
export interface ICreateSecretBinderArgs extends Omit<ICreatePlatformClientArgs, "transport"> {
  /** The service's credentials (`createServiceCredentials`), with which it lists and ends its bindings. */
  readonly credentials: Pick<IServiceCredentials, "forTenant">;
  /**
   * The service account of the service: its slug, or for a customer service
   * the id of the account. Bindings of other services are never touched.
   */
  readonly serviceAccountId: string;
  /**
   * Every `secret://…` the stored object references now, in any of its
   * fields, read from the service's own database after the last commit; none
   * for an object that does not exist. A binding of the object that is not
   * among them is ended, so fail rather than answer with a part of them.
   */
  readonly readReferences: (input: ISecretObject) => Promise<IResult<readonly string[], unknown>>;
}
