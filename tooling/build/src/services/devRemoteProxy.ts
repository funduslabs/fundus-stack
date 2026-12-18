import type { ProxyOptions } from "@rsbuild/core";

import type { DevRemote } from "../interfaces/DevRemote.ts";

/** Forwards `/_modules/<slug>/` to a remote's dev server, which may not set cookies. */
export function devRemoteProxy({ prefix, target }: DevRemote): ProxyOptions {
  return {
    pathFilter: (path) => path.startsWith(prefix),
    target,
    changeOrigin: true,
    followRedirects: false,
    on: {
      proxyRes: (proxyResponse) => {
        delete proxyResponse.headers["set-cookie"];
      },
    },
  };
}
