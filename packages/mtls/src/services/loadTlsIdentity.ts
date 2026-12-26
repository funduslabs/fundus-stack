import { ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { ILoadTlsIdentityArgs } from "../interfaces/ILoadTlsIdentityArgs.ts";
import type { ITlsFiles } from "../interfaces/ITlsFiles.ts";
import type { ITlsIdentity } from "../interfaces/ITlsIdentity.ts";
import type { ITlsMaterial } from "../interfaces/ITlsMaterial.ts";
import { readTlsMaterial } from "./readTlsMaterial.ts";
import { tlsFilesStampOf } from "./tlsFilesStampOf.ts";
import { useTlsMaterial } from "../clients/useTlsMaterial.ts";

/**
 * Reads the TLS files of a service and keeps them current: every use after
 * `reloadInterval` checks whether a file changed and reads the files again
 * if so. Files that cannot be read then, for example a certificate that is
 * written before its key, are reported to `onReloadFailure` and the
 * identity keeps the files it has until the next check.
 *
 * @param args - The files, how often they are checked and what to do when a change cannot be read.
 * @returns The identity, or `invalid_config` when the files cannot be read now.
 */
export function loadTlsIdentity(args: ILoadTlsIdentityArgs): IResult<ITlsIdentity, IError> {
  const now = args.now ?? Date.now;
  const first = readTlsMaterial(args.files);
  if (!first.isOk) return first;
  const state = { material: first.value, version: 1, checkedAt: now() };
  const current = (): ITlsMaterial => {
    if (now() - state.checkedAt < args.files.reloadInterval) return state.material;
    state.checkedAt = now();
    if (stampOf(args.files) === state.material.stamp) return state.material;
    const next = readTlsMaterial(args.files);
    if (!next.isOk) {
      args.onReloadFailure?.(next.error);
      return state.material;
    }
    state.material = next.value;
    state.version += 1;
    return state.material;
  };
  const identity: ITlsIdentity = Object.freeze({
    version: () => {
      current();
      return state.version;
    },
    certificate: () => current().certificate,
    expiresAt: () => current().expiresAt,
    secureContext: () => current().secureContext,
  });
  useTlsMaterial().set(identity, current);
  return ok(identity);
}

/** The stamp of the files, or `undefined` while one of them is missing. */
function stampOf(files: ITlsFiles): string | undefined {
  try {
    return tlsFilesStampOf(files);
  } catch {
    return undefined;
  }
}
