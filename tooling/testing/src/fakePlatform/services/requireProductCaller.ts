import { FundusError } from "@funduslabs/core";
import type { FakeCaller } from "../interfaces/FakeCaller.ts";

/**
 * Throws `403` `permission_not_held` unless the caller is the product with
 * its credential: only products read and write raw relationships (ADR
 * G-0012 §6.2–3). The fake platform does not model
 * `platform.view_access`, so users never read relationships here.
 */
export function requireProductCaller(caller: FakeCaller): void {
  if (caller.kind !== "product") {
    throw new FundusError("permission_not_held", "Only the product's credential may do this here.", {
      status: 403,
    });
  }
}
