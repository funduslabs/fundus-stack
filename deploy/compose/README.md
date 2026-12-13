# Compose setup of the platform

The Fundus platform for local product development and end-to-end tests:
the bundle of ADR G-0011
§2.3 without products. One tenant on `http://localhost:3000`, the operators on
`http://operator.localhost:3000`, and Mailpit, which catches every mail.

It is a local subset of that topology: the platform runs with several
replicas, so this setup shows that it is stateless and that its migrations
are safe to run in parallel. PostgreSQL, SpiceDB and Valkey run as single
instances without high availability; production installations use the
[Helm chart](../charts/fundus-platform/README.md) with their own managed services.

| Service    | What it is                                                                                 | Reached at                       |
| ---------- | ------------------------------------------------------------------------------------------ | -------------------------------- |
| `proxy`    | Caddy: the one entry point, round robin over the platform replicas                         | `http://localhost:3000`          |
| `platform` | The image `fundus-platform` (`apps/service-platform`), 2 replicas (`PLATFORM_REPLICAS`)    | through `proxy`                  |
| `postgres` | PostgreSQL 18: database `fundus` (schema `platform` and its two roles), database `spicedb` | `docker compose exec postgres …` |
| `spicedb`  | SpiceDB on PostgreSQL (`spicedb-migrate` migrates its datastore first)                     | `http://spicedb:8443` inside     |
| `valkey`   | Valkey: realtime fan-out between the replicas                                              | `redis://valkey:6379` inside     |
| `mailpit`  | Mailpit: sign-in codes and invitations                                                     | `http://localhost:8025`          |

Image versions are pinned like the test containers of `@funduslabs/testing`.

## Start

Needs Docker with Compose 2.20 or later (older versions can attach a
service to only one of its networks). Docker Engine 28 or later also keeps
the containers' unpublished ports off your local network.

```bash
cd deploy/compose
./generate-env.sh        # writes .env with random secrets (or: cp .env.example .env and fill it in)
docker compose up -d     # builds fundus-platform:dev from this checkout on the first run
curl -s http://localhost:3000/health/ready
```

`docker compose up -d --build` rebuilds the image after a change.

To run a published image instead, set `FUNDUS_PLATFORM_IMAGE` in `.env`,
e.g. `ghcr.io/funduslabs/fundus-platform:0.1.0`, pull it, and start without
building, so that a failed pull is never replaced by a build of the
checkout under the published name. The registry is private for now
(ADR 0017): log in with a
classic personal access token with `read:packages`.

```bash
docker login ghcr.io -u <github-user>   # password: the token
docker compose pull platform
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
replica (`/etc/fundus/fundus.config.yaml`, ADR G-0011 §3). It holds no
secrets: every `${env:NAME}` comes from the container's environment, which
`compose.yaml` fills from `.env`. After changing it, `docker compose up -d
--force-recreate platform`.

The platform is stateless: the replicas share PostgreSQL, SpiceDB and Valkey.
They apply the migrations at start under a PostgreSQL advisory lock, so
replicas that start together apply each one once, and become ready once
migrated (`/health/ready`; the image's health check). Scale with
`docker compose up -d --scale platform=3`; the proxy picks new replicas up
within seconds. The proxy has a fixed address (`10.89.250.10` in the
network `10.89.250.0/24`, outside the range Docker hands out there), which
`http.trustedProxies` trusts, so rate limits and logs see the client's
address. Change both if the subnet clashes with a network of yours.

| Network (`fundus_…`) | Who is in it                                     | Products                                                   |
| -------------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| `fundus`             | `proxy`, `platform`                              | join it to reach the platform                              |
| `database`           | `postgres`                                       | join it if they keep data (own roles)                      |
| `platform`           | `platform`, `postgres`, SpiceDB, Valkey, Mailpit | never: Mailpit holds sign-in codes, Valkey has no password |

## First run

There is no tenancy mode: a tenant has the address it is created with. An
operator (an address in `platform.operators`, `operator@example.com` here),
who signs in at the operator address `operator.localhost:3000`, creates the
tenant, invites its owner and gives it licenses of the products.
Organizations never acquire or cancel licenses themselves, and nobody signs
up: only operators create tenants and give licenses. This is done through
the API. Every mail is in Mailpit, `http://localhost:8025`.
The session cookies go to a temporary folder outside the checkout.

```bash
API=http://operator.localhost:3000/api/platform/v1      # operators
TENANT_API=http://localhost:3000/api/platform/v1        # the tenant created in step 2
JSONAPI='content-type: application/vnd.api+json'
JARS=$(mktemp -d)   # rm -r "$JARS" when done
```

**1. The operator signs in.** Operators always use an authenticator app,
enrolled at the first sign-in (ADR G-0012 §1.5).

```bash
# Start; note data.id, the sign-in id.
curl -s -c "$JARS/operator" -b "$JARS/operator" -H "$JSONAPI" $API/auth/sign-ins \
  -d '{"data":{"type":"sign-ins","attributes":{"email":"operator@example.com","principalType":"operator"}}}'
SIGN_IN=osn_…

# The 6-digit code from the mail "Your sign-in code" in Mailpit.
curl -s -c "$JARS/operator" -b "$JARS/operator" -H "$JSONAPI" $API/auth/sign-ins/$SIGN_IN/verify-email-code \
  -d '{"data":{"type":"sign-in-codes","attributes":{"code":"123456"}}}'

# status mfa_enrollment_required: enrol an app. meta.secret is an otpauth://
# URI; add it to an authenticator app (or `oathtool --totp -b <secret>`).
curl -s -c "$JARS/operator" -b "$JARS/operator" -H "$JSONAPI" $API/auth/sign-ins/$SIGN_IN/enroll-mfa \
  -d '{"data":{"type":"mfa-factors","attributes":{"name":"Laptop"}}}'

# A code of the app; the answer's meta.recoveryCodes are shown only once.
curl -s -c "$JARS/operator" -b "$JARS/operator" -H "$JSONAPI" $API/auth/sign-ins/$SIGN_IN/verify-mfa \
  -d '{"data":{"type":"mfa-codes","attributes":{"code":"654321"}}}'
```

**2. The operator creates the tenant and invites its owner.** The tenant is
reached at its `host`, here `localhost:3000`:

```bash
curl -s -b "$JARS/operator" -H "$JSONAPI" $API/tenants \
  -d '{"data":{"type":"tenants","attributes":{"name":"Acme","slug":"acme","host":"localhost:3000","ownerEmail":"owner@example.com"}}}'
```

**3. The owner accepts the invitation.** The mail "You are invited to Acme"
links to `…/invitations/accept#token=<token>`, a screen of
`module-platform`; post the token instead. Accepting signs the owner in.

```bash
curl -s -c "$JARS/owner" -b "$JARS/owner" -H 'content-type: application/json' $TENANT_API/auth/invitations/accept \
  -d '{"token":"<token>","displayName":"Olivia Owner"}'
curl -s -b "$JARS/owner" $TENANT_API/auth/me
```

From then on the owner signs in with an email code like the operator, without
`principalType` (and without an authenticator app unless the tenant requires
one): `POST $TENANT_API/auth/sign-ins`, then `verify-email-code` with the code from
Mailpit.

**4. The operator gives the tenant a license.** This needs a product in
`platform.products`: the shipped `fundus.config.yaml` lists none, so add
one first ([Adding a product](#adding-a-product)). Take the tenant id from
the answer of step 2 and the product id from the list. Without
`trialEndsAt` or `endsAt` the license is `active` and has no end.

```bash
TENANT=ten_…
curl -s -b "$JARS/owner" $TENANT_API/organization/products
curl -s -b "$JARS/operator" -H "$JSONAPI" $API/tenants/$TENANT/licenses \
  -d '{"data":{"type":"licenses","relationships":{"product":{"data":{"type":"products","id":"<product id>"}}}}}'
```

## Adding a product

A product joins the installation through `fundus.config.yaml` and the
environment; the commented `example` in `fundus.config.yaml` shows every
part (ADR G-0011 §3.4, ADR G-0012 §12).

1. **`{ slug, origin }`** under `platform.products`, with its `plans`:
   replace `products: []` with a list like the commented `example`. The
   platform reads `<origin>/fundus-manifest.json` at start and every minute;
   the product is `available` once its manifest fits. A product running on
   your machine is reached at `http://host.docker.internal:<port>`; a product
   container joins the network `fundus_fundus` and is reached by its service
   name.
2. **Secret** of its client credentials (`POST /auth/oauth/token`, `sub:
   product:<slug>`): `secret: ${env:<NAME>}`, and the variable added to the
   `platform` service's `environment` (e.g. through a
   `compose.override.yaml`, which Compose reads by itself) and to `.env`.
3. **Subscribers** of platform events under `webhooks`: `url` on the
   product's origin, `eventTypes`, and the signing secret
   `whsec_<base64 of at least 24 bytes>` (`echo "whsec_$(openssl rand -base64 32)"`)
   as a reference like the client secret.
4. **Database** of its own, if it keeps data: two roles of its own in the
   database `fundus` like `platform_owner` and `platform_app` (ADR G-0011
   §2.5), created with `docker compose exec postgres psql -U postgres -d fundus`
   (see `postgres/init/10-platform.sh`, including `grant connect`); the
   product container joins the network `fundus_database`.

Then `docker compose up -d --force-recreate platform`. Requests to
`http://localhost:3000/api/<slug>/…` reach the product through the
platform's proxy, with a product JWT for the signed-in principal, once the
tenant holds a license.
