import type { ServerConfig } from "@rsbuild/core";

/** A function of `server.setup` of Rsbuild. */
export type IServerSetup = Extract<
  NonNullable<ServerConfig["setup"]>,
  (...args: readonly never[]) => unknown
>;
