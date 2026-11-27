# @fundusstack/tsconfig

Shared TypeScript configurations. Extend one of them from a package's `tsconfig.json`:

| Config               | For                                     |
| -------------------- | --------------------------------------- |
| `base.json`          | Strict defaults everything inherits     |
| `library.json`       | Framework-agnostic libraries (Node/DOM) |
| `react-library.json` | React component libraries               |
| `app.json`           | Web apps (React, DOM)                   |

```json
{ "extends": "@fundusstack/tsconfig/library.json", "include": ["src"] }
```
