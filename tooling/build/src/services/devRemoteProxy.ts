import type { ProxyOptions } from "@rsbuild/core";

import type { IDevRemote } from "../interfaces/IDevRemote.ts";

/** Forwards `/_modules/<slug>/` to a remote's dev server, which may not set cookies. */
export function devRemoteProxy({ prefix, target }: IDevRemote): ProxyOptions {
  return {
    pathFilter: (path) => path.startsWith(prefix),
    target,
    changeOrigin: true,
    followRedirects: false,
    on: {
      proxyRes: (proxyResponse) => {
        Reflect.deleteProperty(proxyResponse.headers, "set-cookie");
      },
    },
  };
}
