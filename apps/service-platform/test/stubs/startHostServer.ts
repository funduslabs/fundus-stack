import { createLogger } from "@fundusstack/core";
import { staticServerConfigSchema, startStaticServer } from "@fundusstack/static-server";
import { privateAddressOfHost } from "../support/wayOut/privateAddressOfHost.ts";

/**
 * Starts the image of `app-platform` as the tests need it: the server of
 * `@fundusstack/static-server` that the image runs, with the build of the
 * host (`directory`) and the settings of the image, on 127.0.0.1. With `tls`
 * it serves only mutual TLS with that internal authority, as in an
 * installation, at `https://localhost:<port>`, the name of its certificate.
 *
 * @param input - The build of the host and the TLS files of the server.
 * @returns Its URL and how to stop it.
 */
export async function startHostServer(input: {
  readonly directory: string;
  readonly tls?: {
    readonly certificateFile: string;
    readonly privateKeyFile: string;
    readonly authorityFile: string;
  };
}): Promise<{ readonly url: string; readonly stop: () => Promise<void> }> {
  const config = staticServerConfigSchema.parse({
    logLevel: "error",
    directory: input.directory,
    // The private address of this machine, which the gateways' containers reach.
    host: privateAddressOfHost(),
    fallback: "index.html",
    immutablePrefix: "/static/",
    ...(input.tls === undefined ? {} : { tls: input.tls }),
  });
  const server = await startStaticServer({
    // A free port; the configuration takes only fixed ones.
    config: { ...config, port: 0 },
    logger: createLogger({ level: "error", service: { name: "app-platform", version: "test" } }),
  });
  if (!server.isOk) throw new Error(server.error.detail);
  return {
    url: server.value.url,
    stop: server.value.close,
  };
}
