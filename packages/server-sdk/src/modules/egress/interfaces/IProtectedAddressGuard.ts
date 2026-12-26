import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../../http/interfaces/IRequestError.ts";
import type { IAddressGuard } from "./IAddressGuard.ts";

/** An address guard kept current with the service's own infrastructure (`createProtectedAddressGuard`). */
export interface IProtectedAddressGuard {
  /**
   * The current guard. Before the first resolution of every protected host
   * it waits for that (or for `signal`), and fails with
   * `outbound_guard_unavailable` while any protected host has never been
   * resolved. A new guard (and its agents) is created whenever the
   * protected addresses change.
   */
  current(signal?: AbortSignal): Promise<IResult<IAddressGuard, IRequestError>>;
  /** The protected addresses of the current guard. */
  protectedAddresses(): readonly string[];
  /** Stops resolving again. */
  close(): void;
}
