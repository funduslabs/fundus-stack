import type { ICreateSecretBinderArgs } from "./ICreateSecretBinderArgs.ts";
import type { IPlatformTransport } from "./IPlatformTransport.ts";
import type { ISecretBindingsResource } from "./ISecretBindingsResource.ts";

/** What the functions of one `createSecretBinder` share. */
export interface ISecretBinderContext {
  /** The service and how it reads its objects. */
  readonly input: ICreateSecretBinderArgs;
  /** The bindings of a tenant: as the service itself, or for the user of a transport. */
  readonly bindingsOf: (tenantId: string, user?: IPlatformTransport) => ISecretBindingsResource;
}
