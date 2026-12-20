---
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": minor
---

The module proxy serves a customer module for its checks at `/_modules/_check/<slug>/<path>`, also while it is switched off, so that the administration can load and check it before switching it on. Only a user who holds `platform.manage_modules` gets it (`403` for anyone else; `service-platform` answers the new lookup `X-Fundus-Lookup: module-checks`). These files are fetched every time, never cached, and answered with `Cache-Control: no-store`.
