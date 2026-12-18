# @fundusstack/build

The Rsbuild and Module Federation 2.0 preset of the host `app-platform`. A
private tooling package, used only inside this repository: modules are built
with `defineModuleConfig` of `@fundusstack/module-sdk/build`. Its last published version, 0.1.2 with the
former remote preset `defineRemoteConfig`, stays available under the former scope on GitHub
Packages until the modules of other repositories move to `@fundusstack/module-sdk/build`.

| Export                                | Purpose                                                             |
| ------------------------------------- | ------------------------------------------------------------------- |
| `defineHostConfig(options?, config?)` | Rsbuild config of the host, as an `IResult`                         |
| `HOST_NAME`                           | `fundus_platform`                                                   |
| `ISharedSingletonPackage`             | A package of `SHARED_SINGLETONS` of `@fundusstack/module-sdk/build` |

## The host

```ts
// apps/app-platform/rsbuild.config.ts
import { defineHostConfig } from "@fundusstack/build";

const host = defineHostConfig({
  devRemotes: { "mcp-gateway": "http://localhost:3001" },
});
if (!host.isOk) throw new Error(host.error.detail);

export default host.value;
```

The host is `fundus_platform`. It registers no remotes at build time; after
login it registers the modules the user may use and loads them:

```ts
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";

registerRemotes([
  {
    name: "fundus_mcp_gateway",
    entry: "/_modules/mcp-gateway/1.4.0/mf-manifest.json",
  },
]);
const module = await loadRemote("fundus_mcp_gateway/module");
```

It provides every singleton in the exact version it is built with
(`version` and `requiredVersion`), so a remote that needs a newer one fails to
load instead of running against the wrong React. Its entry may import the
singletons directly (`experiments.asyncStartup`). `defineHostConfig` returns
`invalid_config` when a singleton is not installed, except those in
`optionalSingletons`, or a dev remote is not a module slug and URL; the
config file throws it. A plugin that changes the federation plugin fails the
build when the compiler is created, from an Rsbuild hook (§ 7.10 (2)).
Module Federation provides only the singletons the host's build imports, so
the host imports the root entry `@fundusstack/module-sdk` itself, not only
its host helpers in `@fundusstack/module-sdk/host`.

In development it proxies `/_modules/<slug>/` to each dev server in
`devRemotes`, so the browser stays on one origin as in production. Like the
platform, it forwards only `GET` and `HEAD` (others get `405`) of normalized
paths (no `.` or `..` segments, `//`, `\` or encoded `/`, `\`, `.`; others get
`400`). A middleware that runs before the proxy removes `Cookie`,
`Authorization` and `Proxy-Authorization`; the proxy follows no redirects and
drops `Set-Cookie` of the remote. Proxy rules of `config` are kept.
Port 3000 or `port`.

## Shared singletons

The host shares the list `SHARED_SINGLETONS` of
`@fundusstack/module-sdk/build`, the same list every module shares: `react`
(with `react/jsx-runtime`, `react/jsx-dev-runtime`), `react-dom` (with
`react-dom/client`), `@tanstack/react-router`, `@tanstack/react-query`,
`@fundusstack/ui` and `@fundusstack/module-sdk`. Versions are read from the
nearest `node_modules/<name>/package.json` above the project root.

## Tests

`pnpm test` builds a sample module with `defineModuleConfig` and a sample
host from `test/fixtures/`, serves the host with the module below a proxy
path, serves the same build of the module on another origin
(`http://localhost:<port>`) and loads the page in jsdom from both: the host
loads `./module` through `mf-manifest.json`, checks it with the registry of
`@fundusstack/module-sdk/host` (the `platform` range the build set included)
and renders its page through the host's router with `usePlatform()`. A
module built against a newer React than the host provides is refused by the
Module Federation runtime. Further tests start the host's dev server and
check what its proxy forwards, and create the host's compiler to check its
shared singletons and that no other plugin can change them. The tests import
the package only by its name `@fundusstack/build`.
