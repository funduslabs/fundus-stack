---
"@funduslabs/ui": minor
"@funduslabs/app-platform": patch
---

**Breaking:** `Toaster` and `toast` are built on Radix UI Toast instead of
sonner, so toasts need no patched dependency to pass the Content Security
Policy.

- `toast(title, options)`, `toast.success`, `error`, `warning`, `info`,
  `loading`, `promise` and `dismiss` remain. The options are `id`,
  `description`, `action` (`label`, `onClick`) and `duration`; sonner's other
  options are gone. `promise` returns the promise, and its titles are not
  functions of the outcome.
- `Toaster` takes `position`, `duration`, `label` and `listLabel` only.
