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
| [`@funduslabs/core`](./packages/core)        | `FundusError`, `Result`, `createId`, `loadConfig`, `createLogger`, `FundusEvent`          |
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

Requires Node.js 22.18+ (see `.nvmrc`) and pnpm 10.

```bash
pnpm install
pnpm check        # format, lint, sherif, knip, typecheck, test, build, publint, features
pnpm check:push   # the same without Cucumber features (pre-push hook; CI runs them)
```

| Command                             | What it does                               |
| ----------------------------------- | ------------------------------------------ |
| `pnpm build` / `typecheck` / `test` | Runs the task in every package (Turborepo) |
| `pnpm lint` / `pnpm format`         | oxlint / oxfmt                             |
| `pnpm knip`                         | Unused files, exports and dependencies     |
| `pnpm sherif`                       | Monorepo `package.json` consistency        |
| `pnpm publint`                      | Builds, then checks the packed packages    |
| `pnpm storybook`                    | Storybook of `@funduslabs/ui` on port 6006 |
| `pnpm changeset`                    | Records a change for the next release      |

Conventions: [docs/conventions.md](./docs/conventions.md). Decisions: [docs/decisions/](./docs/decisions/README.md) (this repository) and the
[global ADRs](https://github.com/funduslabs/workspace/blob/main/docs/decisions/README.md).

## License

[Apache-2.0](./LICENSE)
