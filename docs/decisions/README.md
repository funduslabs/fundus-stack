# Architecture decisions

Short records of decisions that affect more than one package in this
repository. Copy the format of an existing ADR, take the next free number, and
link it from the docs it affects.

Decisions that apply to more than one repository are global ADRs (`G-NNNN`) in
the [workspace repository](https://github.com/funduslabs/workspace/blob/main/docs/decisions/README.md)
(ADR G-0009).

| #    | Decision                                                                                             | Status                            |
| ---- | ---------------------------------------------------------------------------------------------------- | --------------------------------- |
| 0003 | [Shared auth and UI](./0003-shared-auth-and-ui.md)                                                   | accepted, amended by G-0011, 0014 |
| 0007 | [Design system in @funduslabs/ui](./0007-design-system.md)                                           | proposed                          |
| 0009 | [Flat, warm visual language](./0009-flat-warm-visual-language.md)                                    | proposed                          |
| 0010 | [service-platform API v1](./0010-service-platform-api-v1.md)                                         | accepted, amended by G-0013       |
| 0011 | [OAuth 2.1 and OIDC on our own code](./0011-oauth-and-oidc-on-own-code.md)                           | accepted, amended by G-0013       |
| 0012 | [Notched panels and line drawings](./0012-notched-panels-and-line-drawings.md)                       | proposed                          |
| 0013 | [Pseudonymization and the pseudonymous actor](./0013-pseudonymization-and-the-pseudonymous-actor.md) | accepted                          |
| 0014 | [Passwordless AuthMethod and LoginScreen](./0014-passwordless-authmethod-and-loginscreen.md)         | accepted                          |
| 0015 | [Stored secrets and secret references](./0015-stored-secrets-and-secret-references.md)               | accepted                          |
| 0016 | [The product outbox in @funduslabs/events-server](./0016-product-outbox.md)                          | accepted                          |
| 0017 | [The image fundus-platform and its release](./0017-platform-image.md)                                | accepted                          |
| 0018 | [The JSON:API client core in @funduslabs/api-client](./0018-jsonapi-client-core.md)                  | accepted                          |
| 0019 | [The Helm chart fundus-platform](./0019-platform-helm-chart.md)                                      | accepted                          |
| 0020 | [The contract test suite in @funduslabs/testing](./0020-contract-test-suite.md)                      | accepted                          |

Moved to the workspace (stubs keep the old links working): 0001 → G-0001,
0002 → G-0002, 0004 → G-0004, 0005 → G-0005, 0006 → G-0006, 0008 → G-0008.
The next local number is 0021.
