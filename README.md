# Fundus Stack

Making AI usable in **large organisations**: AI products, agents and vibe
coding, in a way enterprise architects, security and compliance can approve.

Every Fundus product runs on one **platform**: one host that loads the
modules of every product, one entry point, one sign-in and one model of
roles and permissions for every product and every tenant. **This repository
holds that platform and the shared packages** every product is built with.
Each product lives in its own repository and is self-hosted together with
the platform, under Apache-2.0.

## Products

| Product            | Repository                                                             |
| ------------------ | ---------------------------------------------------------------------- |
| Fundus MCP Gateway | [fundus-mcp-gateway](https://github.com/funduslabs/fundus-mcp-gateway) |

**Fundus Cloud** runs the platform with every product in one installation,
as a service.

## Platform

| Deployable                                              | What it is                                                                                                  |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [`app-platform`](./apps/app-platform/README.md)         | The host: router, layout, navigation, sign-in and administration screens; loads the module of every product |
| [`service-platform`](./apps/service-platform/README.md) | Tenants, users, teams, service accounts, sign-in, authorisation API, products, webhooks                     |
| [`service-gateway`](./apps/service-gateway/README.md)   | The single entry point: every request from outside passes it                                                |

Each deployable ships as an image named after it:
`ghcr.io/funduslabs/app-platform`, `ghcr.io/funduslabs/service-platform` and
`ghcr.io/funduslabs/service-gateway`, one tag per version of the deployable. To
develop a product against it, run it locally with
[`deploy/compose/`](./deploy/compose/README.md):
`./generate-env.sh && docker compose up -d` in that folder. On Kubernetes,
install the platform chart
[`deploy/charts/fundus-platform/`](./deploy/charts/fundus-platform/README.md)
(`oci://ghcr.io/funduslabs/charts/fundus-platform`), which includes the chart
of each deployable (`deploy/charts/<deployable>/`). Every image and chart is signed keyless with cosign
and carries a SLSA build provenance: verify them as
[the platform chart describes](./deploy/charts/fundus-platform/README.md#verify-the-signatures).

## Extensions

Open-source extensions of the platform, each in `extensions/<name>` with its own image and chart.

| Extension                                                       | What it is                                                                   |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [`service-smtp-mail`](./extensions/service-smtp-mail/README.md) | The mail service that delivers the platform's system mails to an SMTP server |

Image `ghcr.io/funduslabs/service-smtp-mail`, chart
[`deploy/charts/service-smtp-mail/`](./deploy/charts/service-smtp-mail/README.md)
(`oci://ghcr.io/funduslabs/charts/service-smtp-mail`). The platform sends every system mail through one mail service
and knows no SMTP itself: the Compose setup and the platform chart include the SMTP mail service, switched on, and
another mail service replaces it by configuration alone ([`deploy/compose`](./deploy/compose/README.md#mail),
[`fundus-platform`](./deploy/charts/fundus-platform/README.md#mail), [writing one](./.docs/mail-service.md)).

## Packages

Every package has a README that lists its exports. The packages are published
to npm under the scope `@fundusstack` (`https://registry.npmjs.org/`) with
restricted access: to install them, be a member of the npm organisation
`fundusstack` and run `npm login`, or give CI a read token for the scope.

How a product switches some of its features off in demos, with an example from the declaration to the interface:
[Features that are off in demos](./.docs/demo-features.md).

| Package                                             | What it gives every product                                                                                                                                                                                     | Runs in                       |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| [`platform-sdk`](./packages/platform-sdk/README.md) | The client of the platform API with its React hooks, and the basics of every package: results, errors, IDs, logging, the event envelope, JSON:API, the product manifest, secret references, TypeScript settings | Browser and Node.js           |
| [`module-sdk`](./packages/module-sdk/README.md)     | What a module is built with: the contract between host and module, the components and styles of the design system (Storybook: `pnpm storybook`), the build preset, fakes and test setup                         | Browser; its tools in Node.js |
| [`server-sdk`](./packages/server-sdk/README.md)     | What a service runs on: the HTTP layer on Nitro, configuration, events and webhooks, SpiceDB, secrets, mail, mutual TLS, static files, approvals, pseudonyms                                                    | Node.js                       |
| [`testing-sdk`](./packages/testing-sdk/README.md)   | How a service is tested: containers, Cucumber steps, the fake platform, the contract tests, the coverage gates                                                                                                  | Node.js                       |

Each package is divided into import paths, such as `@fundusstack/server-sdk/http`; only `platform-sdk` and `module-sdk`
have a root import. They replace 18 earlier packages. `scripts/renamePackages.ts` changes the imports,
the dependencies and the catalog of a repository that still uses those:

```bash
node <path to fundus-stack>/scripts/renamePackages.ts --version <version> <path to the repository>
```

Development packages in [`tooling/`](./tooling), private and used only here: [`build`](./tooling/build)
(the Rsbuild and Module Federation preset of the host). Modules take their test and Storybook setup from
the `/fakes`, `/storybook`, `/vitest` and `/playwright` entries of `@fundusstack/module-sdk`.

## Development

Requires Node.js 24 (see `.nvmrc`), pnpm 10, [mise](https://mise.jdx.dev) and Docker.

```bash
mise install      # the command-line tools of mise.toml
pnpm install
pnpm check        # check:push, the Cucumber features, the database tests and the module tests
pnpm check:push   # every check that needs no service tests (pre-push hook)
```

| Command                             | What it does                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------- |
| `pnpm build` / `typecheck` / `test` | Runs the task in every package (Turborepo)                                       |
| `pnpm test:smoke`                   | The smoke tests of `service-platform`: its features tagged `@smoke`              |
| `pnpm test:features`                | The Cucumber features of the services                                            |
| `pnpm test:modules`                 | Playwright module tests against the built Storybook                              |
| `pnpm lint` / `pnpm format`         | oxlint / oxfmt                                                                   |
| `pnpm knip`                         | Unused files, exports and dependencies                                           |
| `pnpm sherif`                       | Monorepo `package.json` consistency                                              |
| `pnpm publint`                      | Builds, then checks the packed packages                                          |
| `pnpm openapi:export`               | Rewrites the OpenAPI document of `service-platform`                              |
| `pnpm check:commits <base> <head>`  | Checks every commit after the base                                               |
| `pnpm scan:dependencies`            | Trivy: vulnerabilities and licences of the direct dependencies, as CI scans them |
| `pnpm storybook`                    | Storybook of the module SDK on port 6006                                         |
| `pnpm changeset`                    | Records a change for the next release                                            |

How to contribute: [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[Apache-2.0](./LICENSE)
