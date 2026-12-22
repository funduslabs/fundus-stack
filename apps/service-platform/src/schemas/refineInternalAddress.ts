import type { z } from "zod";

/**
 * The rules of `platform.internalAddress`: it needs mutual TLS and is no
 * other address of the installation.
 *
 * @param config - The keys of the `platform` section the rules read.
 * @param context - The refinement context the issues go to.
 */
export function refineInternalAddress(
  config: {
    readonly setup?: { readonly address: string } | undefined;
    readonly operatorAddress?: string | undefined;
    readonly internalAddress?: string | undefined;
    readonly http: { readonly tls?: unknown };
  },
  context: z.RefinementCtx,
): void {
  const { setup, operatorAddress, internalAddress } = config;
  // Only mutual TLS keeps callers from outside the installation away from the internal address.
  if (internalAddress !== undefined && config.http.tls === undefined) {
    context.addIssue({
      code: "custom",
      path: ["internalAddress"],
      message:
        "platform.internalAddress needs platform.http.tls: the internal address lets in only peers of the internal authority.",
    });
  }
  // The internal address belongs to no tenant and is not the address of the operators.
  for (const [path, address] of [
    ["setup", setup?.address],
    ["operatorAddress", operatorAddress],
  ] as const) {
    if (internalAddress !== undefined && address === internalAddress) {
      context.addIssue({
        code: "custom",
        path: [path],
        message: `platform.${path === "setup" ? "setup.address" : path} may not be platform.internalAddress.`,
      });
    }
  }
}
