# Compose setup of the platform

The Fundus platform for local product development and end-to-end tests:
the three deployables of the platform, `app-platform`, `service-platform` and
`service-gateway`, each from its own image, with their infrastructure and
without products. A self-hosted installation with one tenant on
`http://localhost:3000`, the SMTP mail service, and Mailpit, which catches
every mail it sends. Only the gateway and Mailpit publish a port.

This README describes the code as it is today. The target architecture of the
platform differs in places (among them a module image and a service image per
product, and service accounts instead of personal access tokens); see "Where
the rules live" in `AGENTS.md`.

It is a local subset of that topology: the platform runs with several
replicas, so this setup shows that it is stateless and that its migrations
are safe to run in parallel. PostgreSQL, SpiceDB and Valkey run as single
instances without high availability; production installations use the
[Helm chart](../charts/fundus-platform/README.md) with their own managed services.

| Service        | What it is                                                                                                | Reached at                       |
| -------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `gateway`      | The image `service-gateway` (`apps/service-gateway`): the one entry point, every request passes it        | `http://localhost:3000`          |
| `platform`     | The image `service-platform` (`apps/service-platform`), 2 replicas (`PLATFORM_REPLICAS`)                  | through `gateway`                |
| `app-platform` | The image `app-platform` (`apps/app-platform`): the host page as static files, started before the gateway | through `gateway`                |
| `postgres`     | PostgreSQL 18: database `fundus` (schema `platform` and its two roles), database `spicedb`                | `docker compose exec postgres …` |
| `spicedb`      | SpiceDB on PostgreSQL (`spicedb-migrate` migrates its datastore first)                                    | `http://spicedb:8443` inside     |
| `valkey`       | Valkey: realtime fan-out between the replicas, the gateway's cached JWTs and rate limit counters          | `redis://valkey:6379` inside     |
| `smtp-mail`    | The image `service-smtp-mail` (`extensions/service-smtp-mail`): the mail service, hands mails to Mailpit  | by the platform only             |
| `mailpit`      | Mailpit: sign-in codes and invitations                                                                    | `http://localhost:8025`          |

Image versions are pinned like the test containers of `@fundusstack/testing-sdk`.

## Start

Needs Docker with Compose 2.20 or later (older versions can attach a
service to only one of its networks). Docker Engine 28 or later also keeps
the containers' unpublished ports off your local network.

```bash
cd deploy/compose
./generate-env.sh        # writes .env with random secrets (or: cp .env.example .env and fill it in)
docker compose up -d     # builds service-platform:dev, service-gateway:dev, app-platform:dev and service-smtp-mail:dev from this checkout on the first run
curl -s http://localhost:3000/health/ready
```

`docker compose up -d --build` rebuilds the images after a change.

To run published images instead, set `FUNDUS_PLATFORM_IMAGE`,
`FUNDUS_GATEWAY_IMAGE`, `FUNDUS_APP_PLATFORM_IMAGE` and `FUNDUS_SMTP_MAIL_IMAGE` in `.env`, e.g.
`ghcr.io/funduslabs/service-platform:0.22.0`, `ghcr.io/funduslabs/service-gateway:0.22.0`,
`ghcr.io/funduslabs/app-platform:0.12.0` and `ghcr.io/funduslabs/service-smtp-mail:0.1.0`, pull them, and start without
building, so that a failed pull is never replaced by a build of the
checkout under the published name. The registry is private for now: log in with a
classic personal access token with `read:packages`.

```bash
docker login ghcr.io -u <github-user>   # password: the token
docker compose pull platform gateway app-platform smtp-mail
docker compose up -d --no-build
```

`FUNDUS_PORT` and `MAILPIT_PORT` move the two ports; both listen on
`127.0.0.1` only.

`docker compose down` stops everything and keeps the data;
`docker compose down -v` deletes it too (PostgreSQL holds the platform's
tables and SpiceDB's relationships, so both go together). `.env` and the
volume belong together: `postgres/init/` creates the roles with the
passwords of `.env` only when the volume is empty.

## Configuration

[`fundus.config.yaml`](./fundus.config.yaml) is mounted read-only into every
replica (`/etc/fundus/fundus.config.yaml`). It holds no
secrets: every `${env:NAME}` comes from the container's environment, which
`compose.yaml` fills from `.env`. After changing it, `docker compose up -d
--force-recreate platform`.

The platform is stateless: the replicas share PostgreSQL, SpiceDB and Valkey.
They apply the migrations at start under a PostgreSQL advisory lock, so
replicas that start together apply each one once, and become ready once
migrated (`/health/ready`; the image's health check). Scale with
`docker compose up -d --scale platform=3`; the gateway picks new replicas up
within seconds. The platform is reachable from the gateway alone: it
publishes no port, and every request from outside passes the gateway. The
gateway runs as one replica and publishes the port itself, without a load
balancer in front; several replicas of the gateway would need one. It has a
fixed address (`10.89.250.11` in the network `10.89.250.0/24`, outside the
range Docker hands out there), which `http.trustedProxies` of the platform
trusts, so rate limits and logs see the client's address. Change both if the
subnet clashes with a network of yours. The other networks are
`10.89.251.0/24` to `10.89.255.0/24` and `10.89.249.0/24`; `wayOut.clusterNetworks` in `gateway.config.yaml` names all
seven, so change it with them. A project that was started with other subnets needs one `docker compose down` (the data stays).

The platform calls URLs that tenants entered, their webhooks and the `jwks_uri` of clients, through the way out of
the gateway (port 3001 inside the project, not published; `apps/service-gateway`, README: Way out). It reaches public
and private addresses (a `jwks_uri` only public ones), and never loopback, metadata addresses or the project's own
networks; `wayOut.blockedNetworks` and `wayOut.shouldBlockPrivateNetworks` in `gateway.config.yaml` block more. The way out is
required: without `wayOut` in `gateway.config.yaml` and `platform.wayOut.url` in `fundus.config.yaml` neither starts.

| Network (`fundus_…`) | Who is in it                            | Products                                                 |
| -------------------- | --------------------------------------- | -------------------------------------------------------- |
| `fundus`             | `gateway`, `platform`                   | join it to reach the platform                            |
| `database`           | `postgres`                              | join it if they keep data (own roles)                    |
| `platform`           | `platform`, `postgres`, SpiceDB, Valkey | never: Valkey has no password                            |
| `mail`               | `platform`, `smtp-mail`                 | never: only the platform reaches the mail service        |
| `smtp`               | `smtp-mail`, Mailpit                    | never: Mailpit holds sign-in codes                       |
| `exchange`           | `gateway`, Valkey                       | never: Valkey holds the JWTs of the gateway for a minute |
| `host`               | `gateway`, `app-platform`               | never: the host page is served by the gateway alone      |

## Mail

The platform hands every system mail to one mail service, through an encrypted queue of its own, and knows no SMTP
([`.docs/mail-service.md`](../../.docs/mail-service.md)). A mail waits in the queue until the mail service takes it, so
the platform does not wait for the mail service at its start, and a mail service that starts later or is down for a
while delays the mails but does not lose them. The mail service can read sign-in codes and invitation links: trust it
like the platform. Only the platform reaches it (network `mail`).

`fundus.config.yaml` names it in `mail.service`: its URL, `MAIL_SERVICE_URL`, and the signing secret both sides share,
`MAIL_SIGNING_SECRET` of `.env` (`./generate-env.sh` writes one; an `.env` of an earlier setup needs
`MAIL_SIGNING_SECRET=whsec_$(openssl rand -base64 32)` added).

**SMTP (the default).** `smtp-mail` is the SMTP mail service
([its README](../../extensions/service-smtp-mail/README.md)), configured in
[`smtp-mail.config.yaml`](./smtp-mail.config.yaml): it hands every mail to Mailpit. For a real mail server, set its
host, port and login there, keep `isTlsRequired: true`, pass the password as an environment variable of `smtp-mail` in
`compose.yaml` and reference it as `password: ${env:SMTP_PASSWORD}`; then `docker compose up -d --force-recreate
smtp-mail`.

**A mail service of your own.** Set its URL and its signing secret in `.env` and leave `smtp-mail` out:

```bash
MAIL_SERVICE_URL=https://mail.example.com/fundus   # in .env; https, or http to a name inside the project
MAIL_SIGNING_SECRET=whsec_…                        # the secret your mail service checks
docker compose up -d --force-recreate --scale smtp-mail=0 platform
```

Give `--scale smtp-mail=0` to every later `docker compose up` as well; without it `smtp-mail` starts again, unused.

**Check it.** Send a test mail straight to the mail service; the command says whether it accepted the mail, or whether
the address or the secret is wrong or the mail service refused it:

```bash
docker compose exec platform node .output/commands/index.mjs send-test-mail you@example.com
```

The platform's `/metrics` (port 9464 inside the project) shows the waiting mails and the age of the oldest
(`fundus_platform_mail_queue_size`, `fundus_platform_mail_queue_oldest_age`) and counts the mails handed over, refused
and expired; the service README lists them.

## Mutual TLS

The gateway reaches the platform and app-platform over mutual TLS only, as in every installation (note "API gateway", section mTLS):
the platform serves only HTTPS inside, answers no request without a client certificate of the internal authority but its
health checks, and the gateway refuses every plain `http:` address. `./generate-env.sh` runs
[`./generate-certificates.sh`](./generate-certificates.sh), which writes to `certificates/` (ignored by git):

| Folder             | What                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| `authority/`       | The internal authority: `ca.crt` and its key `ca.key`, which no container mounts                           |
| `platform/`        | The platform's certificate for `platform` (server and client): `tls.crt`, `tls.key`, `ca.crt`              |
| `gateway/`         | The gateway's certificate for `gateway` (server of the way out and client): `tls.crt`, `tls.key`, `ca.crt` |
| `app-platform/`    | The certificate of app-platform for `app-platform` (server): `tls.crt`, `tls.key`, `ca.crt`                |
| `products/<name>/` | `./generate-certificates.sh <name>`: a certificate for a product ([Adding a product](#adding-a-product))   |

The certificates are valid for 90 days. Run `./generate-certificates.sh` again to renew them: it keeps the authority,
and the platform, the gateway and app-platform read the new files within a minute, without a restart. Each container mounts its own
folder at `/run/fundus/tls`; the keys there are readable by every local user, as the containers run as another user.
Without a `certificates/` folder (a `.env` of an earlier setup) the platform, the gateway and app-platform do not
start: run `./generate-certificates.sh`. Certificates issued before app-platform served mutual TLS lack
`app-platform/`: run it again. Certificates issued before the way out existed do not let the platform reach it (the
deliveries to tenant webhooks fail): run `./generate-certificates.sh` again.

## First run

The section `setup` of [`fundus.config.yaml`](./fundus.config.yaml) creates
the one tenant of the installation at the first start: the organisation
`Acme` at `http://localhost:3000`. It invites the owner, `owner@example.com`,
by mail; every mail is in Mailpit, `http://localhost:8025` ([Mail](#mail)). No operator and no
API call is needed. `organisation` and `ownerEmail` are used only at the first
start: change them before it. `address` is applied at every start, and a new
one ends every session and token.

**1. The owner accepts the invitation.** The mail "You are invited to Acme"
links to `http://localhost:3000/invitations/accept#token=<token>`, a screen of
`app-platform`: open it, enter a name, and the owner is signed in. Without a
browser, post the token instead, as `smoke-test.sh` does. The session cookie
goes to a temporary folder outside the checkout.

```bash
API=http://localhost:3000/api/platform/v1
JARS=$(mktemp -d)   # rm -r "$JARS" when done

curl -s -c "$JARS/owner" -b "$JARS/owner" -H 'content-type: application/vnd.api+json' $API/auth/invitation-acceptances \
  -d '{"data":{"type":"invitation-acceptances","attributes":{"token":"<token>","displayName":"Olivia Owner"}}}'
curl -s -b "$JARS/owner" $API/auth/me
```

From then on the owner signs in with an email code (and without an
authenticator app unless the tenant requires one): `POST $API/auth/sign-ins`,
then `verify-email-code` with the code from Mailpit.

If the invitation did not arrive or has expired, send it again, with a new
link:

```bash
docker compose exec platform node .output/commands/index.mjs send-owner-invitation
```

If the owner lost the authenticator app and the recovery codes, or left, reset
the access with the owner's address: the owner signs in with an email code
again, and an address without a user is invited as a new owner. An operator
(see [Operators](#operators)) without authenticator app and recovery codes
enrols a new one after the operator reset:

```bash
docker compose exec platform node .output/commands/index.mjs reset-owner-access owner@example.com
docker compose exec platform node .output/commands/index.mjs reset-operator-access operator@example.com
```

**2. Every installed product is enabled for the tenant** at each start, and
the owner can use it. The shipped `fundus.config.yaml` lists none
([Adding a product](#adding-a-product)). The owner reads which products are
enabled:

```bash
curl -s -b "$JARS/owner" $API/organization/products
```

## Operators

A self-hosted installation has no operators. To try the API for operators,
uncomment `operatorAddress` and `operators` in `fundus.config.yaml` and
recreate the `platform` service: `operator@example.com` then signs in at
`http://operator.localhost:3000` (with `"principalType": "operator"`, and an
authenticator app enrolled at the first sign-in) and creates further tenants
with `POST /api/platform/v1/tenants`. A platform with operators enables no
product by itself.

A volume of an earlier setup, whose tenant an operator created, keeps that
tenant: `setup` changes only the tenant it created, and creates none while
others exist. Start over with `docker compose down -v`.

## A service with an address of its own

Uncomment `serviceAddresses` in `fundus.config.yaml` and recreate the `platform` service: the gateway then serves the
operations that the service declares `public` for `https://{serviceAddress}` at `http://signup.localhost:3000/api/signup/…`, without a
sign-in, and nothing else there
([rules](../../apps/service-gateway/README.md#addresses-of-single-services)). Like a product, the service is reached over
mutual TLS only (`./generate-certificates.sh signup`).

## Adding a product

A product joins the installation through `fundus.config.yaml` and the
environment; the commented `example` in `fundus.config.yaml` shows every
part.

1. **`{ slug, origin }`** under `platform.products`:
   replace `products: []` with a list like the commented `example`. The
   platform reads `<origin>/.well-known/fundus-manifest` at start and every minute;
   the product is `available` once its manifest fits. The platform and the
   gateway reach a product over mutual TLS only: its origin is `https://`, and
   it serves with a certificate of the internal authority and asks for one
   (`./generate-certificates.sh <slug>` writes `certificates/products/<slug>/`,
   whose `ca.crt` is the authority to trust). A product running on
   your machine is reached at `https://host.docker.internal:<port>`; a product
   container joins the network `fundus_fundus` and is reached by its service
   name.
2. **Secret** of its service account (`POST /auth/oauth/token`, `client_id` is
   the slug), or `jwks`, its public keys for `private_key_jwt`: `secret: ${env:<NAME>}`, and the variable added to the
   `platform` service's `environment` (e.g. through a
   `compose.override.yaml`, which Compose reads by itself) and to `.env`.
3. **Internal subscribers** of platform events under `platform.internalSubscribers`, for a service that is a
   product or not: `name`, `url`, `eventTypes`, and the signing secret
   `whsec_<base64 of at least 24 bytes>` (`echo "whsec_$(openssl rand -base64 32)"`)
   as a reference like the client secret.
4. **Database** of its own, if it keeps data: two roles of its own in the
   database `fundus` like `platform_owner` and `platform_app`, created with `docker compose exec postgres psql -U postgres -d fundus`
   (see `postgres/init/10-platform.sh`, including `grant connect`); the
   product container joins the network `fundus_database`.

Then `docker compose up -d --force-recreate platform`. Requests to
`http://localhost:3000/api/<slug>/…` reach the product through the
gateway, with a product JWT for the signed-in principal, once the
product is enabled for the tenant.

A product removed from the list loses, a few minutes after the platform started
without it, everything the platform stores about it, such as who holds its
permissions. Adding it again does not bring that back.
