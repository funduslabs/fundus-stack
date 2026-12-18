import type { IRequestFields } from "@fundusstack/server";
import type { Address } from "./Address.ts";

/** The addresses of the installation, looked up at `service-platform`. */
export interface AddressBook {
  /** What the host of the request is; `undefined` when it is no address of the installation. */
  readonly addressOf: (fields: IRequestFields) => Promise<Address | undefined>;
}
