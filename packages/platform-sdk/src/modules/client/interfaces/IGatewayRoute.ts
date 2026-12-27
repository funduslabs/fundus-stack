import type { components } from "../../../generated/v1.ts";

/** A gateway route of the calling service (`gateway-routes`). */
export type IGatewayRoute = {
  readonly id: string;
} & Readonly<components["schemas"]["GatewayRoutesAttributes"]>;
