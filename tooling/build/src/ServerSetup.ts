import type { ServerConfig } from "@rsbuild/core";

/** A function of `server.setup` of Rsbuild. */
export type ServerSetup = Extract<NonNullable<ServerConfig["setup"]>, (...args: never[]) => unknown>;
