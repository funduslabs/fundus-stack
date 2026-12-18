import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { checkNotPurged } from "./services/checkNotPurged.ts";
import { keyVersionsOf } from "./services/keyVersionsOf.ts";
import type { KeyVersions } from "./interfaces/KeyVersions.ts";

/**
 * The versions of a key versions row that may rotate to `version`: the
 * tenant is not being purged, no rotation is running and the new version is
 * higher than the current one.
 */
export function rotatableVersionsOf(
  row: Readonly<Record<string, unknown>> | undefined,
  version: number,
): IResult<KeyVersions, IError<"tenant_purged" | "rotation_running" | "bad_request">> {
  const notPurged = checkNotPurged(row);
  if (!notPurged.isOk) return notPurged;
  const versions = keyVersionsOf(row);
  if (versions.previous !== undefined) {
    return err({
      code: "rotation_running",
      detail: "A key rotation is still running; finish it first.",
      cause: versions,
    });
  }
  if (version <= versions.current) {
    return err({
      code: "bad_request",
      detail: "The new key version must be higher than the current one.",
      cause: { current: versions.current },
    });
  }
  return ok(versions);
}
