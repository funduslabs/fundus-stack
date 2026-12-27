import type { IAddress } from "./IAddress.ts";

/** One looked-up host of the address book, with when its answer ends. */
export interface IAddressBookEntry {
  /** The address of the host, or `undefined` when it is no address. */
  readonly address: IAddress | undefined;
  /** When the answer must be looked up again, in milliseconds since the epoch. */
  readonly endsAt: number;
}
