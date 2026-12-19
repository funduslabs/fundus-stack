import type { StartedNetwork } from "testcontainers";

/**
 * Which image a container of the test environment runs, and on which network.
 */
export interface ContainerImageInput {
  /** The image; the pinned one of `containerImages` when absent. */
  readonly image?: string;
  /**
   * The network of the test run, where the service's container reaches this
   * one by its name; the endpoint then also names that address (`network…`).
   */
  readonly network?: StartedNetwork;
  /** Its name on the network; the starter's own (`postgres`, `spicedb`, …) when absent. */
  readonly name?: string;
}
