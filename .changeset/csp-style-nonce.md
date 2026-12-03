---
"@funduslabs/service-platform": patch
"@funduslabs/module-platform": patch
---

The host page no longer logs Content Security Policy violations. Each answer of the page carries a fresh nonce in `style-src` and in `<meta property="csp-nonce">`; the host hands it to the style elements that Radix's scroll lock adds when a dialog opens, so the lock works again. sonner no longer injects its CSS at runtime (a pnpm patch); the host loads the same rules from `sonner/dist/styles.css`. Inline style attributes stay blocked; the policy has no `'unsafe-inline'`.
