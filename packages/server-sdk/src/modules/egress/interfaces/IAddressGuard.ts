import type { IResult } from "@fundusstack/platform-sdk/core";
import type { Agent } from "node:http";
import type { LookupFunction } from "node:net";
import type { IRequestError } from "../../http/interfaces/IRequestError.ts";
import type { ICreateAgentArgs } from "./ICreateAgentArgs.ts";

/** Checks of outbound connections against forbidden addresses (`createAddressGuard`). */
export interface IAddressGuard {
  /** Whether an IP address is forbidden; IPv4 written as IPv6 counts as IPv4. */
  isForbidden(address: string): boolean;
  /**
   * Fails with `outbound_address_forbidden` when the host of a URL is a
   * forbidden IP literal. Host names pass; their addresses are checked when
   * the connection resolves them (`lookup`).
   */
  checkHostAllowed(hostname: string): IResult<void, IRequestError>;
  /**
   * A DNS lookup for `net.connect` and agents: every address of the host is
   * checked, forbidden ones are removed before the connection picks one,
   * and the lookup fails with `outbound_address_forbidden` when none is left.
   */
  readonly lookup: LookupFunction;
  /**
   * An `http.Agent` or `https.Agent` whose every connection is checked: IP
   * literals before connecting, host names in the lookup on the exact
   * address dialled. Pooled sockets were checked when opened; create a new
   * guard and agents when the forbidden addresses change.
   */
  createAgent(input: ICreateAgentArgs): Agent;
  /**
   * Checks every connection an agent made elsewhere opens from now on, as
   * `createAgent` does, such as an agent that presents a client
   * certificate. The agent is changed and returned; its own `lookup` and
   * that of a request are replaced by the guard's. Sockets it pooled before
   * were not checked, so pass it before its first request.
   */
  guardAgent<TAgent extends Agent>(agent: TAgent): TAgent;
}
