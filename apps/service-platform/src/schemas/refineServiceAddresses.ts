import type { z } from "zod";
import { hostnameOf } from "../services/hostnameOf.ts";

/**
 * The rules of `platform.serviceAddresses`: no address shares its host name
 * with the operator address or the internal address, whatever the ports, and
 * no service is a product or a service of the operators, which take callers
 * with a credential at other addresses. (`refineSetupAddress` keeps the
 * tenant of the setup section away from them.)
 *
 * @param config - The keys of the `platform` section the rules read.
 * @param context - Where the issues are added.
 */
export function refineServiceAddresses(
  config: {
    readonly serviceAddresses: readonly { readonly host: string; readonly slug: string }[];
    readonly operatorAddress?: string | undefined;
    readonly internalAddress?: string | undefined;
    readonly products: readonly { readonly slug: string }[];
    readonly operatorServices: readonly { readonly slug: string }[];
  },
  context: z.RefinementCtx,
): void {
  const otherServices = new Set([...config.products, ...config.operatorServices].map(({ slug }) => slug));
  const { operatorAddress, internalAddress } = config;
  for (const [index, { host, slug }] of config.serviceAddresses.entries()) {
    if (hasSameHostname(host, operatorAddress) || hasSameHostname(host, internalAddress)) {
      const message = `platform.serviceAddresses: ${host} may not have the host name of platform.operatorAddress or platform.internalAddress.`;
      context.addIssue({ code: "custom", path: ["serviceAddresses", index, "host"], message });
    }
    if (!otherServices.has(slug)) continue;
    const message = `platform.serviceAddresses: ${slug} is the slug of a product or of an operator service.`;
    context.addIssue({ code: "custom", path: ["serviceAddresses", index, "slug"], message });
  }
}

/** Whether two addresses have the same host name; not when the other one is missing. */
function hasSameHostname(host: string, other: string | undefined): boolean {
  return other !== undefined && hostnameOf(other) === hostnameOf(host);
}
