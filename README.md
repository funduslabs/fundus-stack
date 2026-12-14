# Fundus Stack

Making AI usable in **large organisations**: AI products, agents and vibe
coding, in a way enterprise architects, security and compliance can approve.

Fundus publishes one open-source project per problem, each in its own
repository, self-hosted and standalone under Apache-2.0. **This repository
holds the shared building blocks** they all use, so every product has the same
login, roles, errors, logging and event format.

## Products

| Product            | Repository                                                             | Status         |
| ------------------ | ---------------------------------------------------------------------- | -------------- |
| Fundus MCP Gateway | [fundus-mcp-gateway](https://github.com/funduslabs/fundus-mcp-gateway) | in development |

**Fundus Cloud** runs the same projects integrated with each other, and adds
a central audit trail, compliance features, additional login methods and SLAs.

## Packages

| Package                                      | What it gives every product                                                               |
| -------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [`@funduslabs/core`](./packages/core)        | `IResult`, `ERROR_CODES`, `memoize`, `createUuidV7`, `loadConfig`, `createLogger`         |
| [`@funduslabs/auth`](./packages/auth)        | `Principal`, `Session`, `AuthMethod`, `AuthProvider`                                      |
| [`@funduslabs/ui`](./packages/ui)            | Design system: components, layouts, `LoginScreen` (Storybook: `pnpm storybook`)           |
| [`@funduslabs/secrets`](./packages/secrets)  | Key ring encryption of stored secrets, secret references, `SecretProvider`, log redaction |
| [`@funduslabs/tsconfig`](./tooling/tsconfig) | Strict TypeScript configs                                                                 |
| [`@funduslabs/build`](./tooling/build)       | Rsbuild and Module Federation presets for the host and product remotes                    |

More are planned, see [docs/architecture.md](./docs/architecture.md).

## Platform

The platform (`apps/service-platform`) ships as the image
`ghcr.io/funduslabs/fundus-platform`. To develop a product against it,
run it locally with [`deploy/compose/`](./deploy/compose/README.md):
`./generate-env.sh && docker compose up -d` in that folder. On Kubernetes,
install the Helm chart [`deploy/charts/fundus-platform/`](./deploy/charts/fundus-platform/README.md)
(`oci://ghcr.io/funduslabs/charts/fundus-platform`), which product charts
depend on.

## Development

Requires Node.js 24 (see `.nvmrc`), pnpm 10, [mise](https://mise.jdx.dev) and Docker.

```bash
mise install      # the command-line tools of mise.toml
pnpm install
pnpm check        # check:push and the Cucumber features
pnpm check:push   # every check that needs no service tests (pre-push hook)
```

| Command                             | What it does                               |
| ----------------------------------- | ------------------------------------------ |
| `pnpm build` / `typecheck` / `test` | Runs the task in every package (Turborepo) |
| `pnpm lint` / `pnpm format`         | oxlint / oxfmt                             |
| `pnpm knip`                         | Unused files, exports and dependencies     |
| `pnpm sherif`                       | Monorepo `package.json` consistency        |
| `pnpm publint`                      | Builds, then checks the packed packages    |
| `pnpm check:commits <base> <head>`  | Checks every commit after the base         |
| `pnpm storybook`                    | Storybook of `@funduslabs/ui` on port 6006 |
| `pnpm changeset`                    | Records a change for the next release      |

Conventions: [docs/conventions.md](./docs/conventions.md). Architecture decisions are recorded in the internal `workspace` repository.

## License

[Apache-2.0](./LICENSE)
