import { createContext, type ReactNode, useContext } from "react";
import type { FederationRuntime } from "../bootstrap/loadProducts.ts";

const FederationContext = createContext<FederationRuntime | undefined>(undefined);

export function FederationProvider({
  runtime,
  children,
}: {
  runtime: FederationRuntime;
  children?: ReactNode;
}) {
  return <FederationContext value={runtime}>{children}</FederationContext>;
}

/** The Module Federation runtime the host loads remotes with. */
export function useFederation(): FederationRuntime {
  const runtime = useContext(FederationContext);
  if (runtime === undefined) throw new Error("useFederation() needs the FederationProvider.");
  return runtime;
}
