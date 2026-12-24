import type { z } from "zod";
import { hostnameOf } from "../services/hostnameOf.ts";
import { isReservedHost } from "../services/isReservedHost.ts";
import { isWithinDomain } from "../services/isWithinDomain.ts";

/**
 * The rules of `platform.setup.address`: the tenant of the section shares no
 * host name with the operator address, has none of `platform.reservedHosts`
 * and `platform.serviceAddresses` and, as it is no demo, is not at or below `platform.demos.baseDomain`.
 *
 * @param config - The keys of the `platform` section the rules read.
 * @param context - The refinement context the issues go to.
 */
export function refineSetupAddress(
  config: {
    readonly setup?: { readonly address: string } | undefined;
    readonly operatorAddress?: string | undefined;
    readonly baseDomain?: string | undefined;
    readonly demos: { readonly baseDomain?: string | undefined };
    readonly reservedHosts: readonly string[];
    readonly serviceAddresses: readonly { readonly host: string }[];
  },
  context: z.RefinementCtx,
): void {
  const { setup, operatorAddress, baseDomain, demos } = config;
  if (setup === undefined) return;
  // Cookies do not stop at a port: no tenant may share the host name of the operators.
  if (operatorAddress !== undefined && hostnameOf(setup.address) === hostnameOf(operatorAddress)) {
    context.addIssue({
      code: "custom",
      path: ["setup", "address"],
      message:
        "platform.setup.address may not have the host name of platform.operatorAddress: the operator address belongs to no tenant.",
    });
  }
  if (isReservedHost({ ...config, baseDomains: [baseDomain, demos.baseDomain], address: setup.address })) {
    context.addIssue({
      code: "custom",
      path: ["setup", "address"],
      message:
        "platform.setup.address is one of platform.reservedHosts or platform.serviceAddresses: the installation keeps it for its own hosts.",
    });
  }
  if (demos.baseDomain !== undefined && isWithinDomain(setup.address, demos.baseDomain)) {
    context.addIssue({
      code: "custom",
      path: ["setup", "address"],
      message: "platform.setup.address may not be below platform.demos.baseDomain: only demos are there.",
    });
  }
}
