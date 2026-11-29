import { createLogger } from "@fundusstack/core";
import packageJson from "../../package.json" with { type: "json" };
import { loadPlatformConfig } from "../config/loadPlatformConfig.ts";
import { operations } from "../generated/operations.ts";
import { compileRoutes } from "../http/dispatcher/compileRoutes.ts";
import { createMemoryIdempotencyStore } from "./createMemoryIdempotencyStore.ts";
import type { ApplicationContext } from "./interfaces/ApplicationContext.ts";

/**
 * Creates the application context once at start: loads the configuration
 * (failing fast when it is invalid), the logger, the compiled route table and
 * the stores. Database, SpiceDB, Valkey and mail clients are added here.
 */
export function createApplicationContext(): ApplicationContext {
  const config = loadPlatformConfig();
  return {
    config,
    logger: createLogger({ level: config.logLevel, fields: { service: "service-platform" } }),
    build: { name: "service-platform", version: packageJson.version, apiVersions: ["v1"] },
    routes: compileRoutes(operations),
    readinessChecks: [],
    idempotencyStore: createMemoryIdempotencyStore(),
  };
}
