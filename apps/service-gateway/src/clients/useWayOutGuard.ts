import { type IError, type IMemoized, type IResult, memoize, ok } from "@fundusstack/core";
import type { ProtectedAddressGuard } from "@fundusstack/server";
import { createWayOutGuard } from "../transport/createWayOutGuard.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useLogger } from "./useLogger.ts";

/**
 * The address guard of every connection to a server of a tenant, with
 * `gateway.wayOut`; `undefined` without it, or why its networks are invalid.
 */
export const useWayOutGuard: IMemoized<IResult<ProtectedAddressGuard | undefined, IError<"invalid_config">>> =
  memoize(() => {
    const config = useGatewayConfig();
    if (config.wayOut === undefined) return ok(undefined);
    return createWayOutGuard({ config, wayOut: config.wayOut, logger: useLogger() });
  });
