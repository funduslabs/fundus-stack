---
"@fundusstack/module-sdk": minor
---

`@fundusstack/module-sdk` replaces `@fundusstack/ui`, which is no longer published. Nothing either exports changed, only
where it is imported from:

| Before                            | Now                                         |
| --------------------------------- | ------------------------------------------- |
| `@fundusstack/ui`                 | `@fundusstack/module-sdk/components`        |
| `@fundusstack/ui/styles.css`      | `@fundusstack/module-sdk/styles/styles.css` |
| `@fundusstack/ui/theme.css`       | `@fundusstack/module-sdk/styles/theme.css`  |
| `@fundusstack/module-sdk/testing` | `@fundusstack/module-sdk/fakes`             |

The host shares `@fundusstack/module-sdk` with its root and `/components` instead of `@fundusstack/ui`, so host and
modules must be built with this version. `react-dom` is no longer an optional peer dependency.
