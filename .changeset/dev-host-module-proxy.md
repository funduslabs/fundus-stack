---
"@funduslabs/module-platform": patch
---

`pnpm dev` of the host now also forwards `/_modules/<slug>/` to the platform (`FUNDUS_PLATFORM_URL`) for every product without its own dev server in `FUNDUS_DEV_REMOTES`, with the session cookie. Before, such a product's console failed to load ("Failed to get manifest") when the host ran from source in front of a running platform.
