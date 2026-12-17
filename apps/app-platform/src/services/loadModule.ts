import { err, type IResult, ok } from "@fundusstack/core";
import type { FederationRuntime } from "../interfaces/hostState.ts";

/** How long a module may take to arrive before it counts as unavailable. */
export const MODULE_TIMEOUT_MS = 10_000;

/**
 * The Module Federation name of a module: `fundus_` and its slug with `-`
 * replaced by `_`, as the build preset of `@fundusstack/module-sdk/build` names it.
 */
export function remoteNameOf(slug: string): string {
  return `fundus_${slug.replaceAll("-", "_")}`;
}

/**
 * The entry of a module on the module proxy of the tenant's origin. The
 * browser never loads a file from the module's own server; the files the
 * entry names are relative to it.
 */
export function moduleEntryOf(slug: string): string {
  return `/_modules/${encodeURIComponent(slug)}/mf-manifest.json`;
}

/**
 * Loads the default export of a module's `./module`, unchecked. A module
 * that fails to load, or does not arrive within `timeoutMs`, is an error
 * with the reason, so it never stops the host or another module.
 * @param federation The Module Federation runtime, with the module's remote registered.
 * @param slug The slug of the module.
 * @param timeoutMs How long the module may take.
 * @returns The default export, or why the module is unavailable.
 */
export async function loadModule(
  federation: FederationRuntime,
  slug: string,
  timeoutMs: number = MODULE_TIMEOUT_MS,
): Promise<IResult<unknown, string>> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<IResult<unknown, string>>((resolve) => {
    timer = setTimeout(() => resolve(err(`${slug} did not arrive within ${timeoutMs / 1000} s`)), timeoutMs);
  });
  const loading = federation.loadRemote<{ default?: unknown }>(`${remoteNameOf(slug)}/module`).then(
    (exported) => ok(exported?.default),
    (error: unknown) => err(`${slug} could not be loaded: ${String(error)}`),
  );
  try {
    return await Promise.race([loading, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
