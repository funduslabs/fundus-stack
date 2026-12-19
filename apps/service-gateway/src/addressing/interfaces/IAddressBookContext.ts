import type { IGatewayConfig } from "../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../../transport/interfaces/IInternalTransport.ts";
import type { IAddressBookEntry } from "./IAddressBookEntry.ts";

/** What the functions of the address book share: how the platform is asked, and its answers. */
export interface IAddressBookContext {
  /** The configuration of the gateway: the platform's address and how long an answer is kept. */
  readonly config: IGatewayConfig;
  /** How the gateway reaches `service-platform`. */
  readonly transport: IInternalTransport;
  /** The kept answers, by host in lower case. */
  readonly entries: Map<string, IAddressBookEntry>;
}
