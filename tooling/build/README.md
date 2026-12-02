# @funduslabs/build

Rsbuild and Module Federation 2.0 presets for the host `module-platform` and
every product remote `module-<slug>`
([ADR G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §1, §4;
[ADR G-0016](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0016-module-contract-and-manifest-schema.md) §1, §3, §5).
A development package: it belongs in `devDependencies`, next to `@rsbuild/core`.

| Export                                               | Purpose                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| `defineRemoteConfig(options, config?)`               | Rsbuild config of a product remote                                 |
| `defineHostConfig(options?, config?)`                | Rsbuild config of the host                                         |
| `remoteName`, `productNamespace`, `modulePublicPath` | `fundus_<namespace>`, `<namespace>`, `/_modules/<slug>/<version>/` |
| `SHARED_SINGLETONS`                                  | The strict singletons and the import paths shared with them        |
| `HOST_NAME`, `ROUTES_EXPOSE`, `REMOTE_MANIFEST_FILE` | `fundus_platform`, `./routes`, `mf-manifest.json`                  |

## A product remote

```ts
// apps/module-mcp-gateway/rsbuild.config.ts
import { defineRemoteConfig } from "@funduslabs/build";
import { manifest } from "@funduslabs/mcp-gateway-contracts";

export default defineRemoteConfig({
  slug: manifest.id, // "mcp-gateway"
  version: manifest.version, // "1.4.0"
  exposes: { "./ServerTab": "./src/slots/ServerTab.tsx" }, // only what slot fills name
});
```

The preset fixes what the module contract requires, and a remote MUST NOT
override it (G-0016 §3.1):

| Setting      | Value                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Remote name  | `fundus_<namespace>` (`fundus_mcp_gateway`), from the slug; `platform` is reserved                                              |
| Exposes      | `./routes` (`./src/routes.ts`, or the `routes` option) and the `exposes` for slot fills                                         |
| Remote entry | `mf-manifest.json` at the root of `dist/`; no HTML page, entries of `config` are replaced                                       |
| Public path  | `/_modules/<slug>/<version>/`, where the platform serves the build; the product image serves `dist/` below `/module/<version>/` |
| Shared       | Every installed singleton with `singleton`, `strictVersion`, `import: false` and `requiredVersion` `^` the installed version    |
| Types        | No federated type generation: types stop at the module boundary (G-0011 §4.7)                                                   |
| Dev server   | `server.base` is the public path, `strictPort`, no CORS headers, no HMR or live reload; port 3001 or `port`                     |

`config` is merged into the result (aliases, `source.define`, further
plugins). The preset applies its fixed settings again in late config hooks
(`order: "post"`, globally and per environment, so `environments.<name>`
cannot override them either), and the build fails when

- the final Rspack config has another federation, container or sharing
  plugin than the preset's, or the preset's plugin runs with other options
  (for example after a plugin's `registerOptionsTransformer`),
- an emitted chunk contains a module of a shared singleton, also inside a
  concatenated module, identified by the `name` of the nearest `package.json`
  above its real path (a dependency with its own copy of `react`, a linked
  workspace package); a copy that tree shaking removed does not count, or
- the emitted `mf-manifest.json` has another name or public path, lacks an
  expose, or shares something else or in another version.

The remote's dev server has no HMR or live reload: the host's proxy forwards
plain HTTP only, so reload the page after a change.

## The host

```ts
// apps/module-platform/rsbuild.config.ts
import { defineHostConfig } from "@funduslabs/build";

export default defineHostConfig({
  devRemotes: { "mcp-gateway": "http://localhost:3001" },
});
```

The host is `fundus_platform`. It registers no remotes at build time; after
login it registers the products the user may use and loads their `./routes`:

```ts
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";

registerRemotes([{ name: "fundus_mcp_gateway", entry: "/_modules/mcp-gateway/1.4.0/mf-manifest.json" }]);
const routes = await loadRemote("fundus_mcp_gateway/routes");
```

It provides every singleton in the exact version it is built with
(`version` and `requiredVersion`), so a remote that needs a newer one fails to
load instead of running against the wrong React. Its entry may import the
singletons directly (`experiments.asyncStartup`). The configuration fails
when a singleton is not installed, except those in `optionalSingletons`.
Module Federation provides only the singletons the host's build imports, so
the host imports `@funduslabs/module-sdk` itself (its host helpers
`createPlatform` and `createModuleRoute` are in the root entry for that).

In development it proxies `/_modules/<slug>/` to each dev server in
`devRemotes`, so the browser stays on one origin as in production. Like the
platform, it forwards only `GET` and `HEAD` (others get `405`) of normalized
paths (no `.` or `..` segments, `//`, `\` or encoded `/`, `\`, `.`; others get
`400`). A middleware that runs before the proxy removes `Cookie`,
`Authorization` and `Proxy-Authorization`; the proxy follows no redirects and
drops `Set-Cookie` of the remote. Proxy rules of `config` are kept.
Port 3000 or `port`.

## Shared singletons

`react` (with `react/jsx-runtime`, `react/jsx-dev-runtime`), `react-dom`
(with `react-dom/client`), `@tanstack/react-router`, `@tanstack/react-query`,
`@funduslabs/ui` and `@funduslabs/module-sdk`. The preset shares the ones the
project has installed and nothing else; everything else is bundled into the
remote. Versions are read from the nearest `node_modules/<name>/package.json`
above the project root.

## Tests

`pnpm test` builds a sample remote and a sample host from `test/fixtures/`,
serves them as the platform does and loads the page in jsdom: the remote's
`./routes` is a `defineRoutes` result of the host's `@funduslabs/module-sdk`,
its page renders through the host's router with `usePlatform()` and its
German resources, and a remote built against a newer React than the host
provides is refused by the Module Federation runtime.
Further tests build remotes that bundle a singleton (nested and linked) or
change the shared options and expect the build to fail, one whose copy is
tree-shaken and expect it to pass, check environment overrides, and start
both dev servers to check CORS and what the host's proxy forwards.
