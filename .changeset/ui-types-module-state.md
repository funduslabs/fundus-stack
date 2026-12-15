---
"@fundusstack/ui": major
"@fundusstack/app-platform": patch
---

The kit follows policy 07 § 7.7 and § 7.12: every property of its interfaces and every array in them
and in parameters is `readonly`, the aliases of Radix parts (`Dialog`, `PopoverTrigger`, `Select`, …)
are components of their own, the toast store and Tailwind's class merge are created once with
`memoize` of `@fundusstack/core` (a new dependency), and the icon tables are `as const` constants.

Breaking: `toast.success(title)`, `toast.error`, `toast.warning`, `toast.info` and `toast.loading`
are `toast(title, { variant: "success" })` and so on; `toast.promise` is `toastPromise` and
`toast.dismiss` is `dismissToast`. Callbacks that take an array (`onValueChange` of a
`DataTableFilter` group) get a `readonly` one. The host uses the new API.
