# @fundusstack/build

## 0.1.2

### Patch Changes

- e76cda0: The peer dependencies name a version range instead of `catalog:`.

## 0.1.1

### Patch Changes

- d272382: Document that the host imports `@funduslabs/module-sdk` so it provides the singleton; the smoke test's sample remote and host now use `defineRoutes`, `usePlatform()` and the host side of `@funduslabs/module-sdk`.

## 0.1.0

### Minor Changes

- 1606cf0: Add `@funduslabs/build`, the Rsbuild and Module Federation presets of ADR G-0016. `defineRemoteConfig({ slug, version })` builds `module-<slug>` as the remote `fundus_<namespace>`: `./routes` and slot fill exposes, `mf-manifest.json`, public path `/_modules/<slug>/<version>/`, and the strict shared singletons with `import: false` and `requiredVersion` `^` the version built against. The build fails when the Module Federation options were changed, a module of a singleton package entered the build, or the emitted manifest no longer matches. `defineHostConfig()` builds `module-platform` as `fundus_platform`, providing every singleton in its exact version (`optionalSingletons` for packages that do not exist yet) and proxying `/_modules/<slug>/` to remote dev servers with `GET`/`HEAD` of normalized paths only and without credentials.
