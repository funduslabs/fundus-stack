import { toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { isInternalHost } from "./isInternalHost.ts";
import { readRequestContext } from "./readRequestContext.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Route middleware of an operation whose `x-fundus-permission` is `demos`:
 * it exists only at the internal address of the platform, which lets in only
 * peers with a client certificate of the installation, and only while the
 * configuration names a service for demos (`platform.demos.service`).
 * Everywhere else it is `404`, before any credential is read, so a stolen
 * key of that service is useless from outside.
 *
 * @returns The route middleware.
 */
export function requireDemosAddress(): Middleware {
  return (event, next) => {
    const context = readRequestContext(event);
    if (!context.isOk) return toHttpError(context.error);
    const config = usePlatformConfig();
    const { url } = context.value;
    if (config.demos.service !== undefined && isInternalHost(config, url.host)) return next();
    return toHttpError({ code: "not_found", detail: `No operation has the path ${url.pathname}.` });
  };
}
