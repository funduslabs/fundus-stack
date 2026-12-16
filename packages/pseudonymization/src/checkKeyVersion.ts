import { FundusError } from "@fundusstack/core";

/** Throws `bad_request` unless the version is an integer of at least 1. */
export function checkKeyVersion(version: number): void {
  if (!Number.isSafeInteger(version) || version < 1) {
    throw new FundusError("bad_request", "A key version is an integer of at least 1.");
  }
}
