import type { IFetchFunction } from "../../api/interfaces/IFetchFunction.ts";
import type { ICreateTransportFetchArgs } from "./ICreateTransportFetchArgs.ts";
import type { IPlatformTransport } from "./IPlatformTransport.ts";

/** What the requests of a `fetch` of `createTransportFetch` with a credential transport share. */
export interface ICredentialFetchContext {
  /** The input of `createTransportFetch`. */
  readonly input: ICreateTransportFetchArgs;
  /** Where the credential comes from. */
  readonly transport: IPlatformTransport;
  /** The `fetch` that reaches the platform. */
  readonly send: IFetchFunction;
  /** The origin of the platform's internal address, when requests go there. */
  readonly internalOrigin?: string;
}
