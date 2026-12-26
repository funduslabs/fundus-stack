import { BlockList, isIP } from "node:net";
import { attempt, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../../http/interfaces/IRequestError.ts";
import { createAddressGuard } from "./createAddressGuard.ts";
import type { IAddressGuard } from "../interfaces/IAddressGuard.ts";
import type { IProtectedAddressGuard } from "../interfaces/IProtectedAddressGuard.ts";
import type { IProtectedAddressSnapshot } from "../interfaces/IProtectedAddressSnapshot.ts";
import type { ICreateAddressGuardArgs } from "../interfaces/ICreateAddressGuardArgs.ts";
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
  let snapshot: IProtectedAddressSnapshot | undefined;

  const refresh = async (): Promise<void> => {
    const resolved = await resolveProtectedHosts({ hosts, known, onResolveFailed });
    const next = resolved === undefined ? undefined : snapshotOf(resolved, guardInput, snapshot);
    if (next === undefined) return;
    const hasChanged = snapshot !== undefined;
    snapshot = next;
    if (hasChanged) onChanged?.(next.addresses);
  };

  const { first, timer } = startRefreshing(refresh, refreshIntervalMs ?? 60_000);
  return ok({
    async current(signal): Promise<IResult<IAddressGuard, IRequestError>> {
      if (snapshot === undefined) await untilSettledOrAborted(first, signal);
      if (snapshot !== undefined) return ok(snapshot.guard);
      return err({
        code: "outbound_guard_unavailable",
        detail: "The protected addresses are not known yet.",
      });
    },
    protectedAddresses: () => snapshot?.addresses ?? [],
    close: () => clearInterval(timer),
  });
}

/**
 * Resolves every protected host and keeps its addresses in `known`; a host
 * that fails keeps its last known addresses.
 *
 * @returns The protected addresses, or `undefined` while a host has never resolved.
 */
async function resolveProtectedHosts(input: {
  readonly hosts: readonly string[];
  readonly known: Map<string, readonly string[]>;
  readonly onResolveFailed: ICreateProtectedAddressGuardArgs["onResolveFailed"];
}): Promise<readonly string[] | undefined> {
  await Promise.all(
    input.hosts.map(async (host) => {
      const resolved = await attempt(() => resolveHostAddresses([host]));
      if (!resolved.isOk) return input.onResolveFailed?.(host, resolved.error);
      input.known.set(
        host,
        resolved.value
          .map((address) => address.split("%")[0] ?? address)
          .filter((address) => isIP(address) !== 0),
      );
    }),
  );
  if (input.known.size < input.hosts.length) return undefined;
  return [...new Set([...input.known.values()].flat())];
}

/** A new snapshot for the protected addresses, or `undefined` when they did not change. */
function snapshotOf(
  resolved: readonly string[],
  guardInput: ICreateAddressGuardArgs,
  current: IProtectedAddressSnapshot | undefined,
): IProtectedAddressSnapshot | undefined {
  const addresses = resolved
    .filter((address) => !(guardInput.isLoopbackAllowed === true && isLoopback(address)))
    .toSorted();
  if (current !== undefined && addresses.join() === current.addresses.join()) return undefined;
  // The input passed the check of the caller and resolved addresses are addresses, so this does not fail.
  const created = createAddressGuard({
    ...guardInput,
    forbidden: [...(guardInput.forbidden ?? []), ...addresses],
  });
  return created.isOk ? { guard: created.value, addresses } : undefined;
}

/** Refreshes now and every `intervalMs`, one refresh at a time. */
function startRefreshing(
  refresh: () => Promise<void>,
  intervalMs: number,
): { readonly first: Promise<void>; readonly timer: NodeJS.Timeout } {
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
  }, intervalMs);
  timer.unref();
  return { first, timer };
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
