---
"@fundusstack/app-platform": minor
"@fundusstack/ui": minor
"@fundusstack/build": minor
---

A developer with `platform.develop_modules` runs a module from their own machine inside a tenant. The development
section of the profile enters a slug and an address (`http` or `https`, host exactly `localhost` or `127.0.0.1`, with a
port and nothing else), switches local modules on and off and removes them, and explains what to check when a module
does not answer. The host checks every address again, loads each switched-on local module directly from its
development server in place of the registered module with its slug, or last with a new slug, and runs the same checks
as for every module. A banner on every page names the local modules and switches them off; every change loads the page
again. A user without a local module loads no script from another origin.

The UI kit has `AppShellBanner` and the `banner` slot of `AppShell`. `defineHostConfig` of `@fundusstack/build` no
longer takes `devRemotes`, and `pnpm dev` of the host no longer reads `FUNDUS_DEV_REMOTES`: a module under development
runs as a local module.
