import type { z } from "zod";
import { isReservedHost } from "../services/isReservedHost.ts";

/**
 * The rules of `platform.setup.address`: the tenant of the section shares no
 * host name with the operator address and has none of `platform.reservedHosts`.
 *
 * @param config - The keys of the `platform` section the rules read.
 * @param context - The refinement context the issues go to.
 */
export function refineSetupAddress(
  config: {
    readonly setup?: { readonly address: string } | undefined;
    readonly operatorAddress?: string | undefined;
    readonly baseDomain?: string | undefined;
    readonly reservedHosts: readonly string[];
  },
  context: z.RefinementCtx,
): void {
  const { setup, operatorAddress, baseDomain, reservedHosts } = config;
  if (setup === undefined) return;
  // Cookies do not stop at a port: no tenant may share the host name of the operators.
  if (operatorAddress !== undefined && setup.address.split(":")[0] === operatorAddress.split(":")[0]) {
    context.addIssue({
      code: "custom",
      path: ["setup", "address"],
      message:
        "platform.setup.address may not have the host name of platform.operatorAddress: the operator address belongs to no tenant.",
    });
  }
  if (isReservedHost({ reservedHosts, baseDomain, address: setup.address })) {
    context.addIssue({
      code: "custom",
      path: ["setup", "address"],
      message:
        "platform.setup.address is one of platform.reservedHosts: the installation keeps it for its own hosts.",
    });
  }
}
