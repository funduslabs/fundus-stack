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

| Package                                           | What it gives every product                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [`core`](./packages/core)                         | Errors, results, IDs, logging and the event envelope                                        |
| [`config`](./packages/config)                     | Loads and validates a deployable's section of `fundus.config.yaml`                          |
| [`server`](./packages/server)                     | The HTTP layer of a service on Nitro: request fields, errors, telemetry                     |
| [`authz`](./packages/authz)                       | A client for SpiceDB's HTTP API                                                             |
| [`events-server`](./packages/events-server)       | The transactional outbox and the delivery of events and webhooks                            |
| [`manifest`](./packages/manifest)                 | Schema and validation of the manifest every product serves                                  |
| [`platform-sdk`](./packages/platform-sdk)         | The client of the platform API                                                              |
| [`api-client`](./packages/api-client)             | The JSON:API client core of every SDK                                                       |
| [`module-sdk`](./packages/module-sdk)             | The contract between the host and the module of a product                                   |
| [`ui`](./packages/ui)                             | The design system: components, layouts, the sign-in screen (Storybook: `pnpm storybook`)    |
| [`secrets`](./packages/secrets)                   | Envelope encryption, `secret://` references, the contract of secret sources, log redaction  |
| [`mail`](./packages/mail)                         | The contract of the mail service of an installation, its signed client, receiving a mail    |
| [`approvals`](./packages/approvals)               | Approval requests with four-eyes decisions                                                  |
| [`mtls`](./packages/mtls)                         | Mutual TLS: certificate authorities and certificates, servers and clients with rotation     |
| [`static-server`](./packages/static-server)       | Static files of a build over mutual TLS with renewed files: the images of hosts and modules |
| [`pseudonymization`](./packages/pseudonymization) | Pseudonyms for people in records and events                                                 |
| [`testing`](./packages/testing)                   | The black-box test setup of a service, the fake platform and the contract tests             |
| [`tsconfig`](./packages/tsconfig)                 | The shared TypeScript configurations                                                        |

Development packages in [`tooling/`](./tooling), private and used only here: [`build`](./tooling/build)
(the Rsbuild and Module Federation preset of the host). Modules take their test and Storybook setup from
the `/testing`, `/storybook`, `/vitest` and `/playwright` entries of `@fundusstack/module-sdk`.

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
| `pnpm storybook`                    | Storybook of the UI package on port 6006                                         |
| `pnpm changeset`                    | Records a change for the next release                                            |

How to contribute: [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[Apache-2.0](./LICENSE)
