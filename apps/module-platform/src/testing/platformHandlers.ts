import { http, HttpResponse, type RequestHandler } from "msw";
import * as fixtures from "./platformFixtures.ts";
import { ADMIN, type Assignment, type Persona } from "./platformFixtures.ts";

/** Any origin: Storybook's, jsdom's, or a static Storybook of an end-to-end run. */
const API = "*/api/platform/v1";
const ORGANIZATION = `${API}/organization`;
const JSON_API = "application/vnd.api+json";

/** A JSON:API resource object as the fake keeps it. */
interface Resource {
  type: string;
  id: string;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, { data?: unknown }>;
}

/** A resource identifier of a linkage, with its `meta`. */
interface Linkage {
  readonly type: string;
  readonly id: string;
  readonly meta?: Record<string, unknown>;
}

export interface PlatformHandlersOptions {
  /** Who is signed in; the owner `ADMIN` by default. */
  readonly persona?: Persona;
  /** No session: `/auth/me` and `/auth/sessions/current` answer `401`, as before the sign-in. */
  readonly signedOut?: boolean;
}

/** A JSON:API document, with the `ETag` of a single resource. */
function document(body: unknown, init: { status?: number; etag?: string } = {}) {
  return HttpResponse.json(body as Record<string, unknown>, {
    status: init.status ?? 200,
    headers: { "content-type": JSON_API, ...(init.etag === undefined ? {} : { etag: init.etag }) },
  });
}

/** A JSON:API error document. */
function refuse(status: number, code: string, detail: string) {
  return document({ errors: [{ status: String(status), code, detail }] }, { status });
}

const noContent = () => new HttpResponse(null, { status: 204 });
const notFound = () => refuse(404, "not_found", "Not found.");

/** The JSON body of a write, or `{}`. */
async function bodyOf(request: Request): Promise<{ data?: any; [key: string]: any }> {
  const text = await request.text();
  return text === "" ? {} : JSON.parse(text);
}

/** The text a `filter[search]` looks in. */
function searchTextOf(resource: Resource): string {
  const { name, displayName, email, clientName, url } = resource.attributes ?? {};
  return [name, displayName, email, clientName, url].filter((value) => typeof value === "string").join(" ");
}

/**
 * Whether a resource passes the `filter[…]` of a list: `id` (a list),
 * `search`, a relationship by id (`parent=null`, `subscription`) or an
 * attribute by value; filters the resource has nothing for are ignored.
 */
function matches(resource: Resource, query: URLSearchParams): boolean {
  for (const [key, value] of query) {
    const name = /^filter\[(\w+)\]$/u.exec(key)?.[1];
    if (name === undefined || name === "usable") continue;
    const values = value.split(",");
    if (name === "id") {
      if (!values.includes(resource.id)) return false;
    } else if (name === "search") {
      if (!searchTextOf(resource).toLowerCase().includes(value.toLowerCase())) return false;
    } else if (resource.relationships?.[name] !== undefined) {
      const data = resource.relationships[name]?.data as { id?: string } | null | undefined;
      if (!values.includes(data?.id ?? "null")) return false;
    } else if (resource.attributes?.[name] !== undefined) {
      if (!values.includes(String(resource.attributes[name]))) return false;
    }
  }
  return true;
}

/** The resources in the order of `sort` (`name`, `-createdAt`, …). */
function sorted(resources: readonly Resource[], sort: string | null): Resource[] {
  const keys = (sort ?? "").split(",").filter(Boolean);
  return resources.toSorted((a, b) => {
    for (const key of keys) {
      const field = key.replace(/^-/u, "");
      const order = String(a.attributes?.[field] ?? "").localeCompare(String(b.attributes?.[field] ?? ""));
      if (order !== 0) return key.startsWith("-") ? -order : order;
    }
    return 0;
  });
}

/** A list document: every match in one page. */
function list(resources: readonly Resource[], request: Request, extra: Record<string, unknown> = {}) {
  const query = new URL(request.url).searchParams;
  const data = sorted(
    resources.filter((resource) => matches(resource, query)),
    query.get("sort"),
  );
  return document({ data, links: { next: null }, ...extra });
}

/** Resources of one type in memory, each with a version for `ETag` and `If-Match`. */
class Store {
  readonly #versions = new Map<string, number>();
  #created = 0;

  constructor(
    readonly items: Resource[],
    readonly prefix: string,
  ) {}

  find(id: string): Resource | undefined {
    return this.items.find((item) => item.id === id);
  }

  etagOf(id: string): string {
    return `"${this.#versions.get(id) ?? 1}"`;
  }

  /** Whether a write's `If-Match`, if sent, is the current `ETag`. */
  current(request: Request, id: string): boolean {
    const ifMatch = request.headers.get("if-match");
    return ifMatch === null || ifMatch === this.etagOf(id);
  }

  add(resource: Omit<Resource, "id">): Resource {
    this.#created += 1;
    const added = { ...resource, id: `${this.prefix}_new${this.#created}` };
    this.items.push(added);
    return added;
  }

  update(
    resource: Resource,
    change: { attributes?: Record<string, unknown>; relationships?: Resource["relationships"] },
  ) {
    resource.attributes = {
      ...resource.attributes,
      ...change.attributes,
      updatedAt: new Date().toISOString(),
    };
    if (change.relationships !== undefined)
      resource.relationships = { ...resource.relationships, ...change.relationships };
    this.#versions.set(resource.id, (this.#versions.get(resource.id) ?? 1) + 1);
  }

  remove(resource: Resource): void {
    this.items.splice(this.items.indexOf(resource), 1);
  }
}

/** A copy of fixtures the handlers may change. */
function copyOf(resources: readonly object[]): Resource[] {
  return structuredClone(resources) as Resource[];
}

/**
 * `GET`, `POST` on `path` and `GET`, `PATCH`, `DELETE` on `path/:id`, from
 * a store; `create` builds what a `POST` adds and any `meta` it answers.
 */
function collection(
  path: string,
  store: Store,
  create?: (body: { data?: any }) => Created | Response,
): RequestHandler[] {
  return [
    http.get(path, ({ request }) => list(store.items, request)),
    http.post(path, async ({ request }) => {
      const body = await bodyOf(request);
      const made: Created | Response = create?.(body) ?? {
        resource: {
          type: body.data?.type,
          attributes: { ...body.data?.attributes, createdAt: new Date().toISOString() },
          relationships: body.data?.relationships ?? {},
        },
      };
      if (made instanceof Response) return made;
      const added = store.add(made.resource);
      return document(
        { data: added, ...(made.meta === undefined ? {} : { meta: made.meta }) },
        { status: 201, etag: store.etagOf(added.id) },
      );
    }),
    http.get(`${path}/:id`, ({ params }) => {
      const found = store.find(String(params["id"]));
      return found === undefined ? notFound() : document({ data: found }, { etag: store.etagOf(found.id) });
    }),
    http.patch(`${path}/:id`, async ({ request, params }) => {
      const found = store.find(String(params["id"]));
      if (found === undefined) return notFound();
      if (!store.current(request, found.id))
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      store.update(found, (await bodyOf(request)).data ?? {});
      return document({ data: found }, { etag: store.etagOf(found.id) });
    }),
    http.delete(`${path}/:id`, ({ request, params }) => {
      const found = store.find(String(params["id"]));
      if (found === undefined) return notFound();
      if (!store.current(request, found.id))
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      store.remove(found);
      return noContent();
    }),
  ];
}

/** What a `POST` to a collection adds, and the `meta` of its answer (a secret shown once). */
interface Created {
  readonly resource: Omit<Resource, "id">;
  readonly meta?: Record<string, unknown>;
}

/** A list below a parent (`/users/:id/sessions`), with `DELETE` of one item. */
function subList(path: string, itemsOf: (parentId: string) => Resource[] | undefined): RequestHandler[] {
  return [
    http.get(path, ({ request, params }) => {
      const items = itemsOf(String(params["id"]));
      return items === undefined ? notFound() : list(items, request);
    }),
    http.delete(`${path}/:itemId`, ({ params }) => {
      const items = itemsOf(String(params["id"])) ?? [];
      const index = items.findIndex((item) => item.id === params["itemId"]);
      if (index === -1) return notFound();
      items.splice(index, 1);
      return noContent();
    }),
  ];
}

/** The product's namespace: its slug with `_` for `-`. */
const namespaceOf = (slug: string) => slug.replaceAll("-", "_");

/** License states that give access. */
const GIVES_ACCESS = new Set(["trial", "active", "cancelled"]);

/** A direct assignment as the resource identifier of `relationships/roles` or `/permissions`. */
function linkageOf(assignment: Assignment): Linkage {
  return {
    type: assignment.kind,
    id: assignment.id,
    meta: { includeSubteams: assignment.includeSubteams === true },
  };
}

/** The one sign-in of the stories, in `status`; any email and code go through. */
function signIn(status: string, meta?: Record<string, unknown>) {
  return document({
    data: {
      type: "sign-ins",
      id: "sgn_story",
      attributes: {
        email: "ada@kestrel.example",
        principalType: "user",
        status,
        attemptsRemaining: 5,
        resendAvailableAt: status === "code_sent" ? new Date(Date.now() + 30_000).toISOString() : null,
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
      },
    },
    ...(meta === undefined ? {} : { meta }),
  });
}

/**
 * The platform API below `/api/platform/v1` as MSW handlers, in memory
 * from `platformFixtures.ts`: the session of a persona, the organisation's
 * directory, teams, roles, permissions and assignments, service accounts
 * and their tokens, products and licenses, applications, webhooks, and the
 * screens before the console (sign-in, consent, invitation). Writes change
 * the lists they belong to, so each call starts from the fixtures again;
 * an unknown id is a JSON:API `404`.
 */
export function platformHandlers(options: PlatformHandlersOptions = {}): RequestHandler[] {
  const persona = options.persona ?? ADMIN;
  const signedIn = options.signedOut !== true;
  const organization = structuredClone(fixtures.organization) as Resource;
  const organizationVersion = { value: 1 };
  const users = new Store(copyOf(fixtures.users), "usr");
  const invitations = new Store(copyOf(fixtures.invitations), "inv");
  const teams = new Store(copyOf(fixtures.teams), "tea");
  const roles = new Store(copyOf(fixtures.roles), "rol");
  const permissions = new Store(copyOf(fixtures.permissions), "permission");
  const serviceAccounts = new Store(copyOf(fixtures.serviceAccounts), "sac");
  const products = copyOf(fixtures.products);
  const licenses = new Store(copyOf(fixtures.licenses), "lic");
  const applications = new Store(copyOf(fixtures.applications), "app");
  const subscriptions = new Store(copyOf(fixtures.webhookSubscriptions), "whs");
  const deliveries = new Store(copyOf(fixtures.webhookDeliveries), "whd");
  const members = structuredClone(fixtures.teamMembers) as Record<string, Linkage[]>;
  const assignments: Assignment[] = structuredClone(fixtures.assignments);
  const credentials = Object.fromEntries(
    Object.entries(fixtures.credentials).map(([userId, kinds]) => [
      userId,
      { mfa: copyOf(kinds.mfa), sessions: copyOf(kinds.sessions), tokens: copyOf(kinds.tokens) },
    ]),
  );
  const tokens = Object.fromEntries(
    Object.entries(fixtures.serviceAccountTokens).map(([id, items]) => [id, copyOf(items)]),
  );
  const authorized = Object.fromEntries(
    Object.entries(fixtures.authorizedApplications).map(([id, items]) => [id, copyOf(items)]),
  );

  const me = () => {
    const found = users.find(persona.userId) ?? (fixtures.users[0] as Resource);
    return {
      ...found,
      attributes: { ...found.attributes, locale: persona.locale ?? found.attributes?.["locale"] },
      relationships: {
        effectivePermissions: { data: persona.permissions.map((id) => ({ type: "permissions", id })) },
      },
    };
  };
  const licenseOf = (slug: string) =>
    licenses.items.find(
      (license) => (license.relationships?.["product"]?.data as { id?: string })?.id === slug,
    );
  const usable = (product: Resource) => {
    const status = licenseOf(product.id)?.attributes?.["status"];
    return GIVES_ACCESS.has(String(status)) && persona.permissions.includes(`${namespaceOf(product.id)}.use`);
  };
  const assigneesOf = (kind: Assignment["kind"], id: string): Linkage[] =>
    assignments
      .filter((assignment) => assignment.kind === kind && assignment.id === id)
      .map(({ subject, includeSubteams }) => ({
        ...subject,
        meta: { includeSubteams: includeSubteams === true },
      }));
  return [
    // The session and the screens before the console.
    http.get(`${API}/auth/me`, () =>
      signedIn ? document({ data: me() }) : refuse(401, "unauthenticated", "Sign in first."),
    ),
    http.get(`${API}/auth/sessions/current`, () =>
      signedIn
        ? document({
            data: credentials[persona.userId]?.sessions[0] ?? fixtures.credentials["usr_ada"]?.sessions[0],
          })
        : refuse(401, "unauthenticated", "Sign in first."),
    ),
    http.delete(`${API}/auth/sessions/current`, () => noContent()),
    http.post(`${API}/auth/sign-ins`, () => signIn("code_sent")),
    http.get(`${API}/auth/sign-ins/:id`, () => signIn("code_sent")),
    http.post(`${API}/auth/sign-ins/:id/resend-code`, () => signIn("code_sent")),
    http.post(`${API}/auth/sign-ins/:id/verify-email-code`, () => signIn("completed")),
    http.post(`${API}/auth/sign-ins/:id/enroll-mfa`, () =>
      signIn("mfa_enrollment_required", {
        secret: "otpauth://totp/Fundus:ada@kestrel.example?secret=JBSWY3DPEHPK3PXP&issuer=Fundus",
      }),
    ),
    http.post(`${API}/auth/sign-ins/:id/verify-mfa`, () => signIn("completed")),
    http.post(`${API}/auth/invitations/accept`, () => signIn("completed")),
    http.get(`${API}/auth/authorizations/:id`, ({ params }) =>
      params["id"] === fixtures.authorization.id ? document({ data: fixtures.authorization }) : notFound(),
    ),
    http.post(`${API}/auth/authorizations/:id/decision`, async ({ request, params }) => {
      if (params["id"] !== fixtures.authorization.id) return notFound();
      const approved = (await bodyOf(request)).data?.attributes?.approved === true;
      const callback = new URL(fixtures.authorization.attributes.redirectUri ?? "");
      callback.searchParams.set(approved ? "code" : "error", approved ? "story-code" : "access_denied");
      return document({ data: fixtures.authorization, meta: { redirectUri: callback.href } });
    }),

    // The organization and its products.
    http.get(ORGANIZATION, () =>
      document({ data: organization }, { etag: `"${organizationVersion.value}"` }),
    ),
    http.patch(ORGANIZATION, async ({ request }) => {
      if (request.headers.get("if-match") !== `"${organizationVersion.value}"`) {
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      }
      const { attributes } = (await bodyOf(request)).data ?? {};
      organization.attributes = { ...organization.attributes, ...attributes };
      organizationVersion.value += 1;
      return document({ data: organization }, { etag: `"${organizationVersion.value}"` });
    }),
    http.get(`${ORGANIZATION}/products`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      if (query.get("filter[usable]") === "true") return list(products.filter(usable), request);
      const withLicenses = products.map((product) => {
        const license = licenseOf(product.id);
        return {
          ...product,
          attributes: { ...product.attributes, module: null, navigation: [], slotFills: [] },
          relationships: {
            license: { data: license === undefined ? null : { type: "licenses", id: license.id } },
          },
        };
      });
      return list(
        withLicenses,
        request,
        query.get("include") === "license" ? { included: licenses.items } : {},
      );
    }),
    ...collection(`${ORGANIZATION}/licenses`, licenses, ({ data }) => {
      const slug = data?.relationships?.product?.data?.id as string;
      const product = products.find((candidate) => candidate.id === slug);
      if (product === undefined) return notFound();
      if (licenseOf(slug) !== undefined) return refuse(409, "license_exists", "The product has a license.");
      const plans = (product.attributes?.["plans"] ?? []) as {
        id: string;
        trialDays?: number | null;
        limits?: object;
      }[];
      const plan = plans.find(
        (candidate) => candidate.id === (data?.attributes?.plan ?? product.attributes?.["defaultPlan"]),
      );
      const trial = typeof plan?.trialDays === "number";
      return {
        resource: {
          type: "licenses",
          attributes: {
            plan: plan?.id,
            status: trial ? "trial" : "active",
            source: "self_service",
            trialEndsAt: trial
              ? new Date(Date.now() + (plan?.trialDays ?? 0) * 86_400_000).toISOString()
              : null,
            endsAt: null,
            limits: plan?.limits ?? {},
            usage: { seats: 0 },
            createdAt: new Date().toISOString(),
          },
          relationships: { product: { data: { type: "products", id: slug } } },
        },
      };
    }),
    ...collection(`${ORGANIZATION}/applications`, applications),

    // The directory.
    ...subList(`${ORGANIZATION}/users/:id/applications`, (id) => (authorized[id] ??= [])),
    ...subList(`${ORGANIZATION}/users/:id/mfa`, (id) => credentials[id]?.mfa ?? []),
    http.post(`${ORGANIZATION}/users/:id/mfa/:factorId/reset`, ({ params }) => {
      const factors = credentials[String(params["id"])]?.mfa ?? [];
      const index = factors.findIndex((factor) => factor.id === params["factorId"]);
      if (index === -1) return notFound();
      factors.splice(index, 1);
      return noContent();
    }),
    ...subList(`${ORGANIZATION}/users/:id/sessions`, (id) => credentials[id]?.sessions ?? []),
    http.delete(`${ORGANIZATION}/users/:id/sessions`, ({ params }) => {
      credentials[String(params["id"])]?.sessions.splice(0);
      return noContent();
    }),
    ...subList(`${ORGANIZATION}/users/:id/tokens`, (id) => credentials[id]?.tokens ?? []),
    ...collection(`${ORGANIZATION}/users`, users),
    ...collection(`${ORGANIZATION}/invitations`, invitations, ({ data }) => ({
      resource: {
        type: "invitations",
        attributes: {
          email: data?.attributes?.email,
          status: "pending",
          expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
          createdAt: new Date().toISOString(),
        },
      },
    })),

    // Teams, roles, permissions and who holds them.
    http.get(`${ORGANIZATION}/teams/:id/relationships/members`, ({ params }) => {
      const linkage = members[String(params["id"])];
      return linkage === undefined ? notFound() : document({ data: linkage, links: { next: null } });
    }),
    http.post(`${ORGANIZATION}/teams/:id/relationships/members`, async ({ request, params }) => {
      const linkage = (members[String(params["id"])] ??= []);
      for (const { type, id } of (await bodyOf(request)).data ?? []) {
        if (!linkage.some((member) => member.id === id)) linkage.push({ type, id });
      }
      return noContent();
    }),
    http.delete(`${ORGANIZATION}/teams/:id/relationships/members`, async ({ request, params }) => {
      const removed = new Set(((await bodyOf(request)).data ?? []).map((member: Linkage) => member.id));
      members[String(params["id"])] = (members[String(params["id"])] ?? []).filter(
        (member) => !removed.has(member.id),
      );
      return noContent();
    }),
    http.get(`${ORGANIZATION}/:type/:id/relationships/:kind`, ({ params }) => {
      const { type, id, kind } = params as { type: string; id: string; kind: string };
      if (kind === "assignees") {
        if (type !== "roles" && type !== "permissions") return notFound();
        return document({ data: assigneesOf(type, id), links: { next: null } });
      }
      if (kind !== "roles" && kind !== "permissions") return notFound();
      const data = assignments
        .filter(
          (assignment) =>
            assignment.kind === kind && assignment.subject.type === type && assignment.subject.id === id,
        )
        .map(linkageOf);
      return document({ data, links: { next: null } });
    }),
    http.post(`${ORGANIZATION}/:type/:id/relationships/:kind`, async ({ request, params }) => {
      const { type, id, kind } = params as { type: string; id: string; kind: string };
      if (type !== "users" && type !== "teams" && type !== "service-accounts") return notFound();
      if (kind !== "roles" && kind !== "permissions") return notFound();
      for (const entry of ((await bodyOf(request)).data ?? []) as Linkage[]) {
        if (kind === "permissions" && !persona.permissions.includes(entry.id)) {
          return refuse(403, "permission_not_held", `You do not hold ${entry.id}.`);
        }
        const index = assignments.findIndex(
          (assignment) =>
            assignment.kind === kind && assignment.id === entry.id && assignment.subject.id === id,
        );
        if (index !== -1) assignments.splice(index, 1);
        assignments.push({
          subject: { type, id },
          kind,
          id: entry.id,
          includeSubteams: entry.meta?.["includeSubteams"] === true,
        });
      }
      return noContent();
    }),
    http.delete(`${ORGANIZATION}/:type/:id/relationships/:kind`, async ({ request, params }) => {
      const { id, kind } = params as { type: string; id: string; kind: string };
      const removed = new Set(((await bodyOf(request)).data ?? []).map((entry: Linkage) => entry.id));
      for (const assignment of assignments.filter(
        (candidate) => candidate.kind === kind && candidate.subject.id === id && removed.has(candidate.id),
      )) {
        assignments.splice(assignments.indexOf(assignment), 1);
      }
      return noContent();
    }),
    ...collection(`${ORGANIZATION}/teams`, teams),
    ...collection(`${ORGANIZATION}/roles`, roles),
    ...collection(`${ORGANIZATION}/permissions`, permissions),

    // Service accounts and their tokens.
    http.post(`${ORGANIZATION}/service-accounts/:id/tokens`, async ({ request, params }) => {
      const account = serviceAccounts.find(String(params["id"]));
      if (account === undefined) return notFound();
      const { attributes } = (await bodyOf(request)).data ?? {};
      const accountTokens = (tokens[account.id] ??= []);
      const token: Resource = {
        type: "api-tokens",
        id: `tok_new${accountTokens.length + 1}`,
        attributes: {
          name: attributes?.name,
          expiresAt: attributes?.expiresAt ?? null,
          lastUsedAt: null,
          createdAt: new Date().toISOString(),
        },
      };
      accountTokens.push(token);
      return document({ data: token, meta: { secret: "fat_story_secret_shown_once" } }, { status: 201 });
    }),
    ...subList(`${ORGANIZATION}/service-accounts/:id/tokens`, (id) =>
      serviceAccounts.find(id) === undefined ? undefined : (tokens[id] ??= []),
    ),
    ...collection(`${ORGANIZATION}/service-accounts`, serviceAccounts, ({ data }) => ({
      resource: {
        type: "service-accounts",
        attributes: {
          description: "",
          expiresAt: null,
          ...data?.attributes,
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        relationships: data?.relationships ?? { owner: { data: { type: "users", id: persona.userId } } },
      },
    })),

    // Webhooks.
    http.post(`${API}/webhook/subscriptions/:id/rotate-secret`, ({ params }) => {
      const found = subscriptions.find(String(params["id"]));
      if (found === undefined) return notFound();
      subscriptions.update(found, {});
      return document(
        { data: found, meta: { secret: "whsec_story_rotated" } },
        { etag: subscriptions.etagOf(found.id) },
      );
    }),
    ...collection(`${API}/webhook/subscriptions`, subscriptions, ({ data }) => ({
      resource: {
        type: "webhook-subscriptions",
        attributes: {
          description: "",
          ...data?.attributes,
          status: "active",
          disabledReason: null,
          createdAt: new Date().toISOString(),
        },
      },
      meta: { secret: "whsec_story_shown_once" },
    })),
    http.post(`${API}/webhook/deliveries/:id/redeliver`, ({ params }) => {
      const original = deliveries.find(String(params["id"]));
      if (original === undefined) return notFound();
      const redelivery = deliveries.add({
        type: "webhook-deliveries",
        attributes: {
          ...original.attributes,
          status: "pending",
          attempts: 0,
          responseStatus: null,
          createdAt: new Date().toISOString(),
        },
        relationships: {
          ...original.relationships,
          redeliveryOf: { data: { type: "webhook-deliveries", id: original.id } },
        },
      });
      return document({ data: redelivery }, { status: 201, etag: deliveries.etagOf(redelivery.id) });
    }),
    ...collection(`${API}/webhook/deliveries`, deliveries),
  ];
}
