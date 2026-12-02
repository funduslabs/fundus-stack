---
"@funduslabs/build": minor
---

Add `@funduslabs/build`, the Rsbuild and Module Federation presets of ADR G-0016. `defineRemoteConfig({ slug, version })` builds `module-<slug>` as the remote `fundus_<namespace>`: `./routes` and slot fill exposes, `mf-manifest.json`, public path `/_modules/<slug>/<version>/`, and the strict shared singletons with `import: false` and `requiredVersion` `^` the version built against; the build fails when a singleton is bundled or the manifest no longer matches. `defineHostConfig()` builds `module-platform` as `fundus_platform`, providing the singletons in their exact versions and proxying `/_modules/<slug>/` to remote dev servers.
