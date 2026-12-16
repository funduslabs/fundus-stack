import { FundusError } from "@fundusstack/core";
import { checkNotPurged, keyVersionsOf } from "./activeKeyVersions.ts";
import type { KeyVersions } from "./interfaces/KeyVersions.ts";

/**
 * The versions of a key versions row that may rotate to `version`: the
 * tenant is not being purged, no rotation is running and the new version is
 * higher than the current one.
 */
export function rotatableVersionsOf(
  row: Readonly<Record<string, unknown>> | undefined,
  version: number,
): KeyVersions {
  checkNotPurged(row);
  const versions = keyVersionsOf(row);
  if (versions.previous !== undefined) {
    throw new FundusError("rotation_running", "A key rotation is still running; finish it first.", {
      status: 409,
      details: { ...versions },
    });
  }
  if (version <= versions.current) {
    throw new FundusError("bad_request", "The new key version must be higher than the current one.", {
      details: { current: versions.current },
    });
  }
  return versions;
}
