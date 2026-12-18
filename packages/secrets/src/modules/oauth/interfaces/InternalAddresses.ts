import type { BlockList } from "node:net";

/** Address lists for the URL checks of OAuth endpoints. */
export interface InternalAddresses {
  /** The loopback networks. */
  readonly loopback: BlockList;
  /** Every network that is not the public internet, loopback included. */
  readonly internal: BlockList;
}
