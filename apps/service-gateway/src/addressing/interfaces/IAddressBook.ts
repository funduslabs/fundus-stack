import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { IAddress } from "./IAddress.ts";

/** The addresses of the installation, looked up at `service-platform`. */
export interface IAddressBook {
  /** What the host of the request is; `undefined` when it is no address of the installation. */
  readonly addressOf: (fields: IRequestFields) => Promise<IAddress | undefined>;
}
