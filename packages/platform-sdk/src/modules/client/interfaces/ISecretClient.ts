import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IEventEnvelope } from "../../core/interfaces/IEventEnvelope.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IBoundSecret } from "./IBoundSecret.ts";
import type { ISecretContext } from "./ISecretContext.ts";
import type { ISecretLocation } from "./ISecretLocation.ts";

/**
 * Resolves the secrets bound to the service and keeps them in the memory of
 * this process. Create it once per process and share it. It is an
 * `ISecretResolver` of `@fundusstack/server-sdk/secrets`.
 */
export interface ISecretClient {
  /** The secret a reference `secret://<folder>/<NAME>` names; `secret_not_bound` when it is not bound to the service. */
  readonly resolve: (
    reference: string | ISecretLocation,
    context: ISecretContext,
  ) => Promise<IResult<IBoundSecret, IApiError>>;
  /** The secret an admin bound to a name the service's manifest declares. */
  readonly resolveDeclared: (
    declaredName: string,
    context: ISecretContext,
  ) => Promise<IResult<IBoundSecret, IApiError>>;
  /**
   * Drops the values an event makes invalid; every other event is ignored.
   * Pass every verified event of a webhook delivery, on every replica.
   */
  readonly handleEvent: (event: Pick<IEventEnvelope, "type" | "tenantId" | "data">) => void;
}
