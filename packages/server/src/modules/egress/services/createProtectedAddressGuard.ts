import { BlockList, isIP } from "node:net";
import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "../../../interfaces/IRequestError.ts";
import { createAddressGuard } from "./createAddressGuard.ts";
import type { IAddressGuard } from "../interfaces/IAddressGuard.ts";
import type { IProtectedAddressGuard } from "../interfaces/IProtectedAddressGuard.ts";
import type { ICreateProtectedAddressGuardArgs } from "../interfaces/ICreateProtectedAddressGuardArgs.ts";
import { resolveHostAddresses } from "./resolveHostAddresses.ts";

/**
 * An address guard that also refuses the service's own infrastructure:
 * `protectedHosts` are resolved at start and every `refreshIntervalMs`,
 * one resolution at a time, while callers get the last complete snapshot.
 * A host that fails to resolve keeps its last known addresses; a change
 * creates a new guard, so callers that key their connection pools by guard
 * drop the old connections.
 *
 * @param input - The protected hosts, the refresh interval, the callbacks and
 *   the input of `createAddressGuard`.
 * @returns The guard, or `invalid_config` for an input `createAddressGuard` refuses.
 */
export function createProtectedAddressGuard(
  input: ICreateProtectedAddressGuardArgs,
): IResult<IProtectedAddressGuard, IError<"invalid_config">> {
  const { protectedHosts, refreshIntervalMs, onResolveFailed, onChanged, ...guardInput } = input;
  const checked = createAddressGuard(guardInput);
  if (!checked.isOk) return checked;
  const hosts = [...new Set(protectedHosts)];
  const known = new Map<string, readonly string[]>();
  let guard: IAddressGuard | undefined;
  let addresses: readonly string[] = [];

  const refresh = async (): Promise<void> => {
    await Promise.all(
      hosts.map(async (host) => {
        const resolved = await attempt(() => resolveHostAddresses([host]));
        if (!resolved.isOk) return onResolveFailed?.(host, resolved.error);
        known.set(
          host,
          resolved.value
            .map((address) => address.split("%")[0] ?? address)
            .filter((address) => isIP(address) !== 0),
        );
      }),
    );
    if (known.size < hosts.length) return;
    const next = [...new Set([...known.values()].flat())]
      .filter((address) => !(guardInput.isLoopbackAllowed === true && isLoopback(address)))
      .toSorted();
    if (guard !== undefined && next.join() === addresses.join()) return;
    // The input passed the check above and resolved addresses are addresses, so this does not fail.
    const created = createAddressGuard({
      ...guardInput,
      forbidden: [...(guardInput.forbidden ?? []), ...next],
    });
    if (!created.isOk) return;
    const hasChanged = guard !== undefined;
    addresses = next;
    guard = created.value;
    if (hasChanged) onChanged?.(next);
  };

  const first = refresh();
  let running: Promise<void> | undefined = first;
  void first.finally(() => {
    running = undefined;
  });
  const timer = setInterval(() => {
    if (running !== undefined) return;
    running = refresh().finally(() => {
      running = undefined;
    });
  }, refreshIntervalMs ?? 60_000);
  timer.unref();

  return ok({
    async current(signal): Promise<IResult<IAddressGuard, IRequestError>> {
      if (guard === undefined) await untilSettledOrAborted(first, signal);
      if (guard !== undefined) return ok(guard);
      return err({
        code: "outbound_guard_unavailable",
        detail: "The protected addresses are not known yet.",
      });
    },
    protectedAddresses: () => addresses,
    close: () => clearInterval(timer),
  });
}

/** Waits for `promise`, or fails with the abort reason of `signal`. */
async function untilSettledOrAborted(promise: Promise<void>, signal: AbortSignal | undefined): Promise<void> {
  if (signal === undefined) return await promise;
  signal.throwIfAborted();
  let stop: (() => void) | undefined;
  const aborted = new Promise<never>((_resolve, reject) => {
    stop = () => reject(signal.reason);
    signal.addEventListener("abort", stop, { once: true });
  });
  try {
    await Promise.race([promise, aborted]);
  } finally {
    if (stop !== undefined) signal.removeEventListener("abort", stop);
  }
}

/** Whether an address is loopback, IPv4 written as IPv6 included. */
function isLoopback(address: string): boolean {
  // Loopback, removed from the protected addresses with `isLoopbackAllowed`.
  const loopback = new BlockList();
  loopback.addSubnet("127.0.0.0", 8, "ipv4");
  loopback.addAddress("::1", "ipv6");
  return loopback.check(address, address.includes(":") ? "ipv6" : "ipv4");
}
