---
"@fundusstack/module-sdk": minor
---

Add the entry `@fundusstack/module-sdk/build` with `defineModuleConfig({ slug, module })`, the Rsbuild preset of every module, and `SHARED_SINGLETONS`. The preset fixes the remote name `fundus_<slug>` (customer slugs `x-…` included), the single exposed file `./module`, the entry `mf-manifest.json`, the strict shared singletons without a copy in the module, a content hash in every file name except the entry, file addresses relative to the entry (`publicPath` `auto`), so the same build loads behind the module proxy and from `http://localhost:<port>`, and CORS headers (`GET`, `HEAD`) on the development server only, for the origins in `hostOrigins`. It sets the field `platform` of the module configuration to `^<major>.<minor>` of the installed module SDK, so nobody writes it by hand; `platform` of `IModule` is optional for that reason, and the host still rejects a module without it. The build fails when a plugin changes the Module Federation options (a second exposed file among them), a shared singleton is bundled, a file other than the entry has no content hash, or the emitted `mf-manifest.json` does not match.

The module SDK is now released in one version with `@fundusstack/service-platform` (a `fixed` group of Changesets), so the version of the installed module SDK is the version of the platform a module is built for.
