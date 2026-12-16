import type { IResult } from "@fundusstack/core";
import type { Agent } from "node:http";
import type { LookupFunction } from "node:net";
import type { RequestError } from "../../jsonApi/interfaces/RequestError.ts";
import type { CheckedAgentInput } from "./CheckedAgentInput.ts";

/** Checks of outbound connections against forbidden addresses (`createAddressGuard`). */
export interface AddressGuard {
  /** Whether an IP address is forbidden; IPv4 written as IPv6 counts as IPv4. */
  isForbidden(address: string): boolean;
  /**
   * Fails with `outbound_address_forbidden` when the host of a URL is a
   * forbidden IP literal. Host names pass; their addresses are checked when
   * the connection resolves them (`lookup`).
   */
  checkHostAllowed(hostname: string): IResult<void, RequestError>;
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
  createAgent(input: CheckedAgentInput): Agent;
}
