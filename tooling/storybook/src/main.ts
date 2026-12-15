import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { Plugin } from "vite";

/** The file name of MSW's service worker, at the root of Storybook. */
export const MOCK_SERVICE_WORKER = "mockServiceWorker.js";

/**
 * A Vite plugin for `viteFinal` of `.storybook/main.ts`: serves MSW's
 * service worker at the root of `storybook dev` and writes it next to
 * `iframe.html` in `storybook build`, from the installed `msw`, so the
 * worker always matches the library and no app commits a copy of it.
 *
 * ```ts
 * viteFinal: (config) => mergeConfig(config, { plugins: [mockServiceWorker()] }),
 * ```
 */
export function mockServiceWorker(): Plugin {
  let root = process.cwd();
  // Resolved from the app, whose `msw` the stories' handlers import.
  const source = () => readFileSync(createRequire(`${root}/`).resolve(`msw/${MOCK_SERVICE_WORKER}`), "utf8");
  return {
    name: "@fundusstack/storybook:mock-service-worker",
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split("?")[0] !== `/${MOCK_SERVICE_WORKER}`) return next();
        response.setHeader("content-type", "text/javascript");
        response.end(source());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: MOCK_SERVICE_WORKER, source: source() });
    },
  };
}
