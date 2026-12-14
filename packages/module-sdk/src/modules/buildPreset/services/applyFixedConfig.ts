import type { RsbuildPluginAPI } from "@rsbuild/core";
import type { IPluginFundusModuleArgs } from "../interfaces/IPluginFundusModuleArgs.ts";

/**
 * Applies what the preset fixes again in late config hooks (`order: "post"`,
 * globally and per environment), so neither `config` nor another plugin nor
 * `environments.<name>` overrides it: addresses relative to the entry, a
 * content hash in every file name, no page of its own, no HMR or live reload,
 * and CORS headers on the development server only, for the host origins.
 * @param api The API of the preset's Rsbuild plugin.
 * @param args The port and the host origins.
 */
export function applyFixedConfig(
  api: RsbuildPluginAPI,
  { port, hostOrigins }: IPluginFundusModuleArgs,
): void {
  api.modifyRsbuildConfig({
    order: "post",
    handler: (config, { mergeRsbuildConfig }) => {
      const merged = mergeRsbuildConfig(config, { server: { port, strictPort: true } });
      // Module Federation allows every origin on the development server of a remote.
      const headers = Object.entries(merged.server?.headers ?? {}).filter(
        ([name]) => !name.toLowerCase().startsWith("access-control-"),
      );
      const isCors = api.context.action === "dev" && hostOrigins.length > 0;
      merged.server = {
        ...merged.server,
        headers: Object.fromEntries(headers),
        cors: isCors ? { origin: [...hostOrigins], methods: ["GET", "HEAD"] } : false,
      };
      return merged;
    },
  });
  api.modifyEnvironmentConfig({
    order: "post",
    handler: (config, { mergeEnvironmentConfig }) => {
      const merged = mergeEnvironmentConfig(config, {
        output: { target: "web", assetPrefix: "auto", filenameHash: { enable: "always" } },
        dev: { assetPrefix: "auto", hmr: false, liveReload: false },
      });
      // Only the remote entry: no page or entry of its own, and no HMR client.
      merged.source.entry = { index: { import: [], html: false } };
      merged.dev.client = { ...merged.dev.client, port: "" };
      return merged;
    },
  });
}
