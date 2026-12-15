import type { RsbuildPluginAPI } from "@rsbuild/core";
import type { IDevHostServer } from "../interfaces/IDevHostServer.ts";
import type { IRegisterDevHostArgs } from "../interfaces/IRegisterDevHostArgs.ts";
import { moduleOriginOf } from "./moduleOriginOf.ts";
import { startDevHost } from "./startDevHost.ts";

/**
 * Starts the development host once the module's development server runs
 * (`pnpm dev`), and stops it with that server. The build and the preview
 * server never start it.
 * @param api The API of the preset's Rsbuild plugin.
 * @param args The module and the options of the development host.
 */
export function registerDevHost(api: RsbuildPluginAPI, { devHost, ...module }: IRegisterDevHostArgs): void {
  if (devHost === false) return;
  let server: IDevHostServer | undefined;
  api.onAfterStartDevServer(async ({ port }) => {
    const { host } = api.getNormalizedConfig().server;
    const moduleOrigin = moduleOriginOf(host, port);
    server = await startDevHost({
      ...devHost,
      ...module,
      moduleOrigin,
      ...(host === undefined ? {} : { host }),
    });
    api.logger.info(`Development host of ${module.slug}: http://localhost:${server.port}/`);
  });
  api.onCloseDevServer(async () => {
    await server?.close();
    server = undefined;
  });
}
