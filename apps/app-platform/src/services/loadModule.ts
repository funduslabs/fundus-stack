import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { MODULE_TIMEOUT_MS } from "../constants/MODULE_TIMEOUT_MS.ts";
import type { IFederationRuntime } from "../interfaces/IFederationRuntime.ts";
import { remoteNameOf } from "./remoteNameOf.ts";

/**
 * Loads the default export of a module's `./module`, unchecked. A module
 * that fails to load, or does not arrive within `timeoutMs`, is an error
 * with the reason, so it never stops the host or another module.
 *
 * @param federation The Module Federation runtime, with the module's remote registered.
 * @param target The slug of the module, and the name of the remote it is registered as (its own by default).
 * @param timeoutMs How long the module may take.
 * @returns The default export, or why the module is unavailable.
 */
export async function loadModule(
  federation: IFederationRuntime,
  target: { readonly slug: string; readonly remote?: string },
  timeoutMs: number = MODULE_TIMEOUT_MS,
): Promise<IResult<unknown, string>> {
  const { slug, remote = remoteNameOf(slug) } = target;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<IResult<unknown, string>>((resolve) => {
    timer = setTimeout(() => resolve(err(`${slug} did not arrive within ${timeoutMs / 1000} s`)), timeoutMs);
  });
  const loading = federation.loadRemote<{ default?: unknown }>(`${remote}/module`).then(
    (exported) => ok(exported?.default),
    (error: unknown) => err(`${slug} could not be loaded: ${String(error)}`),
  );
  try {
    return await Promise.race([loading, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
