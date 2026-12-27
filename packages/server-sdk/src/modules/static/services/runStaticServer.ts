import { loadFundusConfig } from "../../config/config/loadFundusConfig.ts";
import { createLogger, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import type { IStaticServerConfig } from "../interfaces/IStaticServerConfig.ts";
import { staticServerConfigSchema } from "../schemas/staticServerConfigSchema.ts";
import { startStaticServer } from "./startStaticServer.ts";

/**
 * The main function of an image that serves a build: reads its section of
 * `fundus.config.yaml` (the file of `FUNDUS_CONFIG`) over the defaults of
 * the image, such as the directory of its build, starts the server
 * (`startStaticServer`) and stops it on `SIGTERM` and `SIGINT`, after the
 * open connections. The image of `app-platform` runs it with the section
 * `appPlatform`.
 *
 * @param input - The name of the section, the defaults of the image and the
 *   service in the log.
 * @returns Nothing once the server runs, or `invalid_config`.
 */
export async function runStaticServer(input: {
  readonly section: string;
  readonly defaults: Partial<
    Pick<IStaticServerConfig, "directory" | "fallback" | "immutablePrefix" | "port">
  >;
  readonly service: { readonly name: string; readonly version: string };
}): Promise<IResult<void, IError<"invalid_config">>> {
  const schema = z.preprocess(
    (section) => ({ ...input.defaults, ...(typeof section === "object" ? section : {}) }),
    staticServerConfigSchema,
  );
  const config = loadFundusConfig({ schema, section: input.section });
  if (!config.isOk) return config;
  const logger = createLogger({ level: config.value.logLevel, service: input.service });
  const server = await startStaticServer({ config: config.value, logger });
  if (!server.isOk) return server;
  if (config.value.tls === undefined) logger.warn("the static files are served over plain HTTP");
  logger.info("service started");
  const stop = (): void => {
    logger.info("service stopping");
    void server.value.close();
  };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  return ok(undefined);
}
