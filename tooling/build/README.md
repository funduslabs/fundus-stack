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
| Remote entry | `mf-manifest.json` at the root of `dist/`; no HTML page, no own entry                                                           |
| Public path  | `/_modules/<slug>/<version>/`, where the platform serves the build; the product image serves `dist/` below `/module/<version>/` |
| Shared       | Every installed singleton with `singleton`, `strictVersion`, `import: false` and `requiredVersion` `^` the installed version    |
| Types        | No federated type generation: types stop at the module boundary (G-0011 §4.7)                                                   |
| Dev server   | `server.base` is the public path, `strictPort`, CORS off; port 3001 or `port`                                                   |

`config` is merged into the result (aliases, `source.define`, further
plugins). The preset applies its fixed settings again in a late config hook
(`order: "post"`), and `rsbuild build` fails when

- the build contains a copy of a shared singleton (for example a dependency
  that imports `react` from its own `node_modules`), or
- the emitted `mf-manifest.json` has another name or public path, or lacks an
  expose.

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
singletons directly (`experiments.asyncStartup`). In development it proxies
`/_modules/<slug>/` to each dev server in `devRemotes`, so the browser stays
on one origin as in production. Port 3000 or `port`.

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
`./routes` renders with the host's React, and a remote built against a newer
React than the host provides is refused by the Module Federation runtime.
