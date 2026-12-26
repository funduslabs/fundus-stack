import { type IError, type IMemoized, type IResult, memoize, ok } from "@fundusstack/platform-sdk/core";
import { createWayOutGuard } from "../transport/createWayOutGuard.ts";
import type { IWayOutGuards } from "../transport/interfaces/IWayOutGuards.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useLogger } from "./useLogger.ts";

/**
 * The address guards of `gateway.wayOut`: the one of every connection to a
 * server of a tenant, and the one that also blocks all private networks, or
 * why the networks are invalid.
 */
export const useWayOutGuards: IMemoized<IResult<IWayOutGuards, IError<"invalid_config">>> = memoize(() => {
  const config = useGatewayConfig();
  const logger = useLogger();
  const standard = createWayOutGuard({ config, wayOut: config.wayOut, logger });
  if (!standard.isOk) return standard;
  const refusingPrivate = createWayOutGuard({
    config,
    wayOut: { ...config.wayOut, shouldBlockPrivateNetworks: true },
    logger,
  });
  if (!refusingPrivate.isOk) {
    standard.value.close();
    return refusingPrivate;
  }
  return ok({ standard: standard.value, refusingPrivate: refusingPrivate.value });
});
