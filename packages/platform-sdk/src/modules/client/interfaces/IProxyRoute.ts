import type { components } from "../../../generated/v1.ts";

/** A proxy route of the calling service (`proxy-routes`). */
export type IProxyRoute = {
  readonly id: string;
} & Readonly<components["schemas"]["ProxyRoutesAttributes"]>;
