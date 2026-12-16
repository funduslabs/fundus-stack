---
"@fundusstack/service-platform": minor
---

Module files are served at `/_modules/<slug>/<path>` from the address of the module in the configuration of the
installation (`module.url`), for every module of the installation in the tenant's module list, until the module
proxy of the gateway takes this over. The version in the path, the version check of the manifest and the check of
`<slug>.use` are gone: every user of the tenant loads every module's configuration, whose `isEnabled` decides.
Customer modules are served only by the module proxy.
