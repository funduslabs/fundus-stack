# @funduslabs/service-platform

## 0.2.1

### Patch Changes

- Bundles the new versions of `@funduslabs/api-client`, `@funduslabs/platform-sdk`.

## 0.2.0

### Minor Changes

- 0512a3a: `module-platform`, the Module Federation host (ADR G-0011 §4, ADR G-0016): after sign-in it reads the session and the products the user may use, registers their remotes, loads each `./routes`, builds the route tree once and renders the `AppShell` layout with product switcher, the navigation of the manifests, user menu and tenant name in English and German; unavailable products (`incompatible`, `unreachable`, failing remotes) are shown as such, products the user may not use are never loaded. Each product gets its `usePlatform()` object; `PluginSlot` renders slot fills, empty without plugins.

  `service-platform` serves the host's build on tenant origins (`FUNDUS_MODULE_PLATFORM_DIR`, with a Content Security Policy of the tenant origin only), serves module assets at `/_modules/<slug>/<version>/<path>` for users who may use the product (ADR G-0016 §3.3), and `products` gains `localizedName`, `module`, `navigation` and `slotFills` for the products the caller may use (§6.3.5, §7.3). The image `fundus-platform` contains the host.

### Patch Changes

- Updated dependencies [45b4c15]
- Updated dependencies [3e7ef7d]
- Updated dependencies [cd1f329]
  - @funduslabs/secrets@0.3.1
  - @funduslabs/server@0.4.0

## 0.1.0

### Minor Changes

- d5e760f: The image `fundus-platform` (`apps/service-platform/Dockerfile`): non-root, with a health check on `/health/ready` and OCI version labels, published to `ghcr.io/funduslabs/fundus-platform` for every version of service-platform (ADR 0017). `deploy/compose/` runs it for local product development.

### Patch Changes

- Updated dependencies [3538908]
- Updated dependencies [db9e013]
- Updated dependencies [ac1d784]
  - @funduslabs/authz@0.1.1
  - @funduslabs/config@0.1.1
  - @funduslabs/core@0.1.1
  - @funduslabs/events-server@0.2.1
  - @funduslabs/secrets@0.3.0
  - @funduslabs/server@0.3.0
