import type { IDemoModeState } from "@fundusstack/module-sdk/fakes";
import { http, HttpResponse, type RequestHandler } from "msw";
import { localModuleRefusalOf, moduleRefusalOf } from "./customerModuleHandlers.ts";
import { certificateAuthorityHandler, refusalOf } from "./customerServiceHandlers.ts";
import type { IOrganizationLogoAttributes } from "../../src/interfaces/IOrganizationLogoAttributes.ts";
import { drawUploadedLogo } from "./drawUploadedLogo.ts";
import type { LOGOS } from "./logoFixtures.ts";
import { type NotificationHandlersOptions, notificationHandlers } from "./notificationHandlers.ts";
import * as fixtures from "./platformFixtures.ts";
import { ADMIN, type Assignment, type Persona } from "./platformFixtures.ts";
import { type SecretHandlersOptions, secretHandlers } from "./secretHandlers.ts";
import { type Channels, storyAccess, storyAccessHandler } from "./storyAccess.ts";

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

/** A logo of `logoFixtures.ts`. */
type LogoFixture = (typeof LOGOS)[keyof typeof LOGOS];

/** A resource identifier of a linkage, with its `meta`. */
interface Linkage {
  readonly type: string;
  readonly id: string;
  readonly meta?: Record<string, unknown>;
}

export interface PlatformHandlersOptions extends NotificationHandlersOptions, SecretHandlersOptions {
  /** Who is signed in; the owner `ADMIN` by default. */
  readonly persona?: Persona;
  /** No session: `/auth/me` and `/auth/sessions/current` answer `401`, as before the sign-in. */
  readonly signedOut?: boolean;
  /** The modules of the tenant, in their order; `modules` of the fixtures by default. */
  readonly modules?: typeof fixtures.modules;
  /** The signed-in user's local modules (`/auth/local-modules`); none by default. */
  readonly localModules?: ReturnType<typeof fixtures.localModuleOf>[];
  /** The organization enforces single sign-on; it does not by default. */
  readonly isSsoEnforced?: boolean;
  /** The contact link of the installation; none by default. */
  readonly supportUrl?: string;
  /** What the platform says about the demo mode; `inactive` by default, `unknown` answers `503`. */
  readonly demoMode?: IDemoModeState;
  /** What the platform says about a tour: never asked by default; `failing` answers `503`, `read-only` refuses the answer. */
  readonly tourChoice?: TourChoiceState;
  /** The logo of the organization; none by default, `unavailable` answers `503`. */
  readonly logo?: LogoFixture | "unavailable";
  /** Users who are break-glass accounts; none by default. */
  readonly breakGlassUserIds?: readonly string[];
}

/** Whether the signed-in user still has to be asked for a tour, or what they answered. */
export type TourChoiceState = "never" | "asked" | "tour" | "exploration" | "failing" | "read-only";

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

/** An attribute as text: a string as it is, every other value as JSON. */
function textOf(value: unknown): string {
  return typeof value === "string" ? value : JSON.stringify(value);
}

/**
 * Whether a resource passes the `filter[…]` of a list: `id` (a list),
 * `search`, a relationship by id (`parent=null`, `subscription`) or an
 * attribute by value; filters the resource has nothing for are ignored.
 */
function matches(resource: Resource, query: URLSearchParams): boolean {
  for (const [key, value] of query) {
    const name = /^filter\[(\w+)\]$/u.exec(key)?.[1];
    if (name === undefined || name === "isUsable") continue;
    const values = value.split(",");
    if (name === "id") {
      if (!values.includes(resource.id)) return false;
    } else if (name === "search") {
      if (!searchTextOf(resource).toLowerCase().includes(value.toLowerCase())) return false;
    } else if (resource.relationships?.[name] !== undefined) {
      const data = resource.relationships[name]?.data as { id?: string } | null | undefined;
      if (!values.includes(data?.id ?? "null")) return false;
    } else if (resource.attributes?.[name] !== undefined) {
      if (!values.includes(textOf(resource.attributes[name]))) return false;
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
      const order = textOf(a.attributes?.[field] ?? "").localeCompare(textOf(b.attributes?.[field] ?? ""));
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
  const total = query.get("page[total]") === "true" ? { meta: { page: { total: data.length } } } : {};
  return document({ data, links: { next: null }, ...total, ...extra });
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
    // A prefix that is the start of a UUID makes ids the SDK accepts where it checks them.
    const id = this.prefix.endsWith("-")
      ? `${this.prefix}${String(this.#created).padStart(12, "0")}`
      : `${this.prefix}_new${this.#created}`;
    const added = { ...resource, id };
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

/** The ten recovery codes every new or renewed authenticator app of the stories gets. */
const RECOVERY_CODES = Array.from(
  { length: 10 },
  (_, index) => `story-${String(index).padStart(2, "0")}-code`,
);

/** A code that is never right, for stories of a wrong code. */
const WRONG_CODE = "000000";

/**
 * The signed-in user's own authenticator apps (`/auth/mfa-factors`) and
 * the confirmation of the session (`/auth/sessions/current/reauthenticate`),
 * as the platform rules them: while the user has an active app, adding,
 * removing an active one and new recovery codes need a confirmed session
 * (`403 reauthentication_required`); `000000` is a wrong code, any other
 * one is right; the last active app stays when MFA is required.
 */
function ownMfaHandlers(factors: Resource[], isMfaRequired: () => boolean): RequestHandler[] {
  const session = { confirmed: false, created: 0 };
  const isActive = (factor: Resource) => factor.attributes?.["status"] === "active";
  const needsConfirmation = () => !session.confirmed && factors.some(isActive);
  const unconfirmed = () => refuse(403, "reauthentication_required", "Confirm the session first.");
  const wrongCode = () => refuse(422, "validation_failed", "The code is not right.");
  const find = (id: unknown) => factors.find((factor) => factor.id === id);
  return [
    http.get(`${API}/auth/mfa-factors`, ({ request }) => list(factors, request)),
    http.post(`${API}/auth/mfa-factors`, async ({ request }) => {
      const name = String((await bodyOf(request)).data?.attributes?.name ?? "").trim();
      if (name === "") return refuse(422, "validation_failed", "Enter a name.");
      if (factors.some((factor) => !isActive(factor))) return refuse(409, "conflict", "One is pending.");
      if (needsConfirmation()) return unconfirmed();
      session.created += 1;
      const factor: Resource = {
        type: "mfa-factors",
        id: `01900000-0012-7000-8000-${String(session.created).padStart(12, "0")}`,
        attributes: {
          kind: "totp",
          name,
          status: "pending",
          lastUsedAt: null,
          createdAt: new Date().toISOString(),
        },
      };
      factors.push(factor);
      const secret = `otpauth://totp/Fundus:${encodeURIComponent(name)}?secret=JBSWY3DPEHPK3PXP&issuer=Fundus`;
      return document({ data: factor, meta: { credential: secret } }, { status: 201 });
    }),
    http.post(`${API}/auth/mfa-factors/:id/verify`, async ({ request, params }) => {
      const factor = find(params["id"]);
      if (factor === undefined) return notFound();
      if ((await bodyOf(request)).data?.attributes?.code === WRONG_CODE) return wrongCode();
      factor.attributes = { ...factor.attributes, status: "active" };
      return document({ data: factor, meta: { credential: RECOVERY_CODES } });
    }),
    http.post(`${API}/auth/mfa-factors/:id/regenerate-recovery-codes`, ({ params }) => {
      const factor = find(params["id"]);
      if (factor === undefined) return notFound();
      if (needsConfirmation()) return unconfirmed();
      const data = { type: "recovery-code-sets", id: factor.id, attributes: { remaining: 10 } };
      return document({ data, meta: { credential: RECOVERY_CODES } }, { status: 201 });
    }),
    http.delete(`${API}/auth/mfa-factors/:id`, ({ params }) => {
      const factor = find(params["id"]);
      if (factor === undefined) return notFound();
      if (isActive(factor) && needsConfirmation()) return unconfirmed();
      if (isActive(factor) && isMfaRequired() && factors.filter(isActive).length === 1) {
        return refuse(409, "conflict", "MFA is required.");
      }
      factors.splice(factors.indexOf(factor), 1);
      return noContent();
    }),
    http.post(`${API}/auth/sessions/current/reauthenticate`, async ({ request }) => {
      const { code, recoveryCode } = (await bodyOf(request)).data?.attributes ?? {};
      if (code === WRONG_CODE || (recoveryCode !== undefined && !RECOVERY_CODES.includes(recoveryCode))) {
        return wrongCode();
      }
      session.confirmed = true;
      return document({
        data: { type: "sessions", id: "01900000-0007-7616-8461-000000000000", attributes: {} },
      });
    }),
  ];
}

/** A direct assignment as the resource identifier of `relationships/roles` or `/permissions`. */
function linkageOf(assignment: Assignment): Linkage {
  return {
    type: assignment.kind,
    id: assignment.id,
    meta: { shouldIncludeSubteams: assignment.shouldIncludeSubteams === true },
  };
}

/** The one sign-in of the stories, in `status`; any email and code go through. */
function signIn(status: string, meta?: Record<string, unknown>) {
  return document({
    data: {
      type: "sign-ins",
      id: "01900000-0005-7737-846f-727900000000",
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
 * and their client secrets, products, applications, webhooks, secrets
 * (`secretHandlers.ts`), the user's
 * notifications and the realtime channel (`notificationHandlers.ts`), and the
 * screens before the console (sign-in, consent, invitation). Writes change
 * the lists they belong to, so each call starts from the fixtures again;
 * an unknown id is a JSON:API `404`.
 */
export function platformHandlers(options: PlatformHandlersOptions = {}): RequestHandler[] {
  const persona = options.persona ?? ADMIN;
  const signedIn = options.signedOut !== true;
  // What `POST /__story/access` changes while the console runs.
  const access = storyAccess(persona, options.modules ?? fixtures.modules);
  const channels: Channels = new Set();
  const organization = structuredClone(fixtures.organization) as Resource;
  if (options.isSsoEnforced === true) {
    organization.attributes = {
      ...organization.attributes,
      settings: {
        security: { isMfaRequired: false, isSsoEnforced: true, isJustInTimeProvisioningEnabled: false },
      },
    };
  }
  if (options.supportUrl !== undefined) {
    organization.attributes = { ...organization.attributes, supportUrl: options.supportUrl };
  }
  const organizationVersion = { value: 1 };
  const users = new Store(copyOf(fixtures.users), "usr");
  const invitations = new Store(copyOf(fixtures.invitations), "inv");
  const teams = new Store(copyOf(fixtures.teams), "01900000-0003-7000-8000-");
  const roles = new Store(copyOf(fixtures.roles), "rol");
  const permissions = new Store(copyOf(fixtures.permissions), "permission");
  const serviceAccounts = new Store(copyOf(fixtures.serviceAccounts), "01900000-0004-7000-8001-");
  /** A deleted user or service account leaves their teams. */
  function dropDeletedMembers(): void {
    for (const [team, linkage] of Object.entries(members)) {
      members[team] = linkage.filter(({ id }) => (users.find(id) ?? serviceAccounts.find(id)) !== undefined);
    }
  }
  const products = copyOf(fixtures.products);
  const applications = new Store(copyOf(fixtures.applications), "app");
  const subscriptions = new Store(copyOf(fixtures.webhookSubscriptions), "01900000-000f-7000-8001-");
  const customerServices = new Store(copyOf(fixtures.customerServices), "01900000-0013-7000-8001-");
  const identityProviders = new Store(copyOf(fixtures.identityProviders), "01900000-0010-7000-8001-");
  const isSsoEnforced = (): boolean =>
    (organization.attributes?.["settings"] as { security?: { isSsoEnforced?: boolean } } | undefined)
      ?.security?.isSsoEnforced === true;
  const customerModules = new Store(copyOf(fixtures.customerModules), "01900000-0014-7000-8001-");
  const localModules = new Store(copyOf(options.localModules ?? []), "01900000-0015-7000-8001-");
  for (const id of options.breakGlassUserIds ?? []) {
    const user = users.find(id);
    if (user !== undefined) user.attributes = { ...user.attributes, isBreakGlass: true };
  }
  const isActiveBreakGlass = (user: Resource): boolean =>
    user.attributes?.["status"] === "active" && user.attributes?.["isBreakGlass"] === true;
  const deliveries = new Store(copyOf(fixtures.webhookDeliveries), "01900000-000e-7000-8001-");
  const members = structuredClone(fixtures.teamMembers) as Record<string, Linkage[]>;
  const assignments: Assignment[] = structuredClone(fixtures.assignments);
  const credentials = Object.fromEntries(
    Object.entries(fixtures.credentials).map(([userId, kinds]) => [
      userId,
      { mfa: copyOf(kinds.mfa), sessions: copyOf(kinds.sessions) },
    ]),
  );
  const serviceAccountCredentials = Object.fromEntries(
    Object.entries(fixtures.serviceAccountCredentials).map(([id, items]) => [id, copyOf(items)]),
  );
  /** How many credentials the stories created, for their ids. */
  let createdCredentials = 0;
  const authorized = Object.fromEntries(
    Object.entries(fixtures.authorizedApplications).map(([id, items]) => [id, copyOf(items)]),
  );

  // The persona's language and theme are those of its account, which `PATCH /auth/me` changes.
  const self = users.find(persona.userId);
  if (self !== undefined) {
    self.attributes = {
      ...self.attributes,
      ...(persona.locale === undefined ? {} : { locale: persona.locale }),
      ...(persona.theme === undefined ? {} : { theme: persona.theme }),
    };
  }
  const me = () => {
    const found = users.find(access.userId) ?? fixtures.users[0];
    if (found === undefined) throw new Error("The fixtures hold no user.");
    return {
      ...found,
      relationships: {
        effectivePermissions: { data: access.permissions.map((id) => ({ type: "permissions", id })) },
      },
    };
  };
  const usable = (product: Resource) =>
    product.attributes?.["isEnabled"] === true && access.permissions.includes(`${product.id}.use`);
  const assigneesOf = (kind: Assignment["kind"], id: string): Linkage[] =>
    assignments
      .filter((assignment) => assignment.kind === kind && assignment.id === id)
      .map(({ subject, shouldIncludeSubteams }) => ({
        ...subject,
        meta: { shouldIncludeSubteams: shouldIncludeSubteams === true },
      }));
  const linkedIds = (resource: Resource | undefined, name: string): string[] =>
    [(resource?.relationships?.[name]?.data ?? []) as Linkage | Linkage[]].flat().map((entry) => entry.id);
  /** A team and the teams above it. */
  const lineOf = (id: string | undefined): string[] =>
    id === undefined ? [] : [id, ...lineOf(linkedIds(teams.find(id), "parent")[0])];
  /** What a member is given directly, by its teams and by the teams above them. */
  const accessOf = (memberId: string) => {
    const own = Object.keys(members).filter((id) => members[id]?.some((member) => member.id === memberId));
    const line = own.flatMap(lineOf);
    const given = assignments.filter(
      ({ subject, shouldIncludeSubteams }) =>
        subject.id === memberId ||
        own.includes(subject.id) ||
        (shouldIncludeSubteams === true && line.includes(subject.id)),
    );
    const idsOf = (kind: Assignment["kind"]) => [
      ...new Set(given.filter((entry) => entry.kind === kind).map((entry) => entry.id)),
    ];
    const teamIdsOf = (roleId: string) =>
      given
        .filter(({ kind, id, subject }) => kind === "roles" && id === roleId && subject.type === "teams")
        .map(({ subject }) => subject.id);
    const isDirect = (roleId: string) =>
      given.some(({ kind, id, subject }) => kind === "roles" && id === roleId && subject.id === memberId);
    return {
      roles: idsOf("roles").map((id) => ({ id, isDirect: isDirect(id), teamIds: teamIdsOf(id) })),
      permissionIds: idsOf("permissions"),
    };
  };
  /** Whether the persona holds a role or permission, as the platform demands of who gives it. */
  const isHeld = ({ kind, id }: Assignment): boolean => {
    if (kind === "permissions") return access.permissions.includes(id);
    const role = roles.find(id);
    if (role?.attributes?.["builtIn"] === "owner")
      return assigneesOf("roles", id).some((assignee) => assignee.id === access.userId);
    return linkedIds(role, "permissions").every((permission) => access.permissions.includes(permission));
  };
  return [
    // The session and the screens before the console.
    storyAccessHandler(access, channels),
    http.get(`${API}/auth/me`, async () => {
      if (!signedIn) return refuse(401, "unauthenticated", "Sign in first.");
      if (access.stalled) return new Promise<never>(() => {});
      if (access.failure !== undefined)
        return refuse(access.failure, "story_failure", "The story fails here.");
      const data = me();
      const answer = document({ data }, { etag: users.etagOf(data.id) });
      // A slow answer holds what the platform read when it was asked.
      if (access.delayMs > 0) await new Promise((resolve) => setTimeout(resolve, access.delayMs));
      return answer;
    }),
    // Only the user's own language and theme change, with `If-Match` as the platform demands.
    http.patch(`${API}/auth/me`, async ({ request }) => {
      if (!signedIn) return refuse(401, "unauthenticated", "Sign in first.");
      const found = users.find(persona.userId);
      if (found === undefined) return notFound();
      if (request.headers.get("if-match") === null)
        return refuse(428, "precondition_required", "Send If-Match.");
      if (!users.current(request, found.id))
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      const { data } = await bodyOf(request);
      if (data?.id !== found.id) return refuse(422, "id_mismatch", "data.id is not your own id.");
      const { locale, theme } = data?.attributes ?? {};
      users.update(found, {
        attributes: {
          ...(locale === undefined ? {} : { locale }),
          ...(theme === undefined ? {} : { theme }),
        },
      });
      return document({ data: me() }, { etag: users.etagOf(found.id) });
    }),
    http.get(`${API}/auth/sessions/current`, () =>
      signedIn
        ? document({
            data:
              credentials[persona.userId]?.sessions[0] ??
              fixtures.credentials["01900000-0000-7616-8461-000000000000"]?.sessions[0],
          })
        : refuse(401, "unauthenticated", "Sign in first."),
    ),
    http.delete(`${API}/auth/sessions/current`, () => noContent()),
    ...notificationHandlers(options, channels),
    ...ownMfaHandlers(
      (credentials[persona.userId] ??= { mfa: [], sessions: [] }).mfa,
      () =>
        (organization.attributes?.["settings"] as { security?: { isMfaRequired?: boolean } } | undefined)
          ?.security?.isMfaRequired === true,
    ),
    http.get(`${API}/auth/sign-in-methods`, () =>
      document({
        data: {
          type: "sign-in-methods",
          id: organization.id,
          attributes: {
            isEmailCodeAvailable: true,
            isSsoEnforced: isSsoEnforced(),
            identityProviders: identityProviders.items
              .filter((provider) => provider.attributes?.["status"] === "active")
              .map((provider) => ({ id: provider.id, name: provider.attributes?.["name"] })),
            privacyNoticeUrls: null,
          },
        },
      }),
    ),
    http.post(`${API}/auth/sign-ins`, () => signIn("code_sent")),
    http.get(`${API}/auth/sign-ins/:id`, () => signIn("code_sent")),
    http.post(`${API}/auth/sign-ins/:id/resend-code`, () => signIn("code_sent")),
    http.post(`${API}/auth/sign-ins/:id/verify-email-code`, () => signIn("completed")),
    http.post(`${API}/auth/sign-ins/:id/enroll-mfa`, () =>
      signIn("mfa_enrollment_required", {
        credential: "otpauth://totp/Fundus:ada@kestrel.example?secret=JBSWY3DPEHPK3PXP&issuer=Fundus",
      }),
    ),
    http.post(`${API}/auth/sign-ins/:id/verify-mfa`, () => signIn("completed")),
    http.post(`${API}/auth/invitation-acceptances`, () => signIn("completed")),
    http.get(`${API}/auth/authorizations/:id`, ({ params }) =>
      params["id"] === fixtures.authorization.id ? document({ data: fixtures.authorization }) : notFound(),
    ),
    http.post(`${API}/auth/authorizations/:id/decide`, async ({ request, params }) => {
      if (params["id"] !== fixtures.authorization.id) return notFound();
      const approved = (await bodyOf(request)).data?.attributes?.isApproved === true;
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
      if (attributes?.settings?.security?.isSsoEnforced === true && !isSsoEnforced()) {
        if (!identityProviders.items.some((item) => item.attributes?.["status"] === "active")) {
          return refuse(
            409,
            "identity_provider_required",
            "Enforcing single sign-on needs an active provider.",
          );
        }
        if (!users.items.some(isActiveBreakGlass)) {
          return refuse(
            409,
            "break_glass_user_required",
            "Enforcing single sign-on needs a break-glass user.",
          );
        }
      }
      organization.attributes = { ...organization.attributes, ...attributes };
      organizationVersion.value += 1;
      return document({ data: organization }, { etag: `"${organizationVersion.value}"` });
    }),
    http.get(`${ORGANIZATION}/products`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      if (query.get("filter[isUsable]") === "true") return list(products.filter(usable), request);
      // The overview of the owner and the admins: every product, marked as enabled or not.
      return list(products, request);
    }),
    http.get(`${ORGANIZATION}/modules`, ({ request }) =>
      access.modulesFailure === undefined
        ? list(copyOf(access.modules), request)
        : refuse(access.modulesFailure, "story_failure", "The story fails here."),
    ),
    ...collection(`${ORGANIZATION}/applications`, applications),

    // The directory.
    ...subList(`${ORGANIZATION}/users/:id/authorized-applications`, (id) => (authorized[id] ??= [])),
    ...subList(`${ORGANIZATION}/users/:id/mfa-factors`, (id) => credentials[id]?.mfa ?? []),
    http.post(`${ORGANIZATION}/users/:id/mfa-factors/:factorId/reset`, ({ params }) => {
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
    // While single sign-on is enforced, the last active break-glass user stays one.
    http.patch(`${ORGANIZATION}/users/:id`, async ({ request, params }) => {
      const found = users.find(String(params["id"]));
      if (found === undefined || !isSsoEnforced() || !isActiveBreakGlass(found)) return undefined;
      const { attributes } = (await bodyOf(request.clone())).data ?? {};
      const isLast = users.items.filter(isActiveBreakGlass).length === 1;
      return isLast && (attributes?.isBreakGlass === false || attributes?.status === "deactivated")
        ? refuse(409, "break_glass_user_required", "The last break-glass user stays one.")
        : undefined;
    }),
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
        relationships: data?.relationships ?? {},
      },
    })),

    // Teams, roles, permissions and who holds them.
    http.get(`${ORGANIZATION}/teams/:id/relationships/members`, ({ params }) => {
      dropDeletedMembers();
      // A team created in the story has no members yet.
      const id = String(params["id"]);
      const linkage = members[id] ?? (teams.find(id) === undefined ? undefined : []);
      if (linkage === undefined) return notFound();
      if (!access.permissions.includes("platform.view_access"))
        return document({ data: linkage, links: { next: null } });
      const data = linkage.map((member) => ({ ...member, meta: { access: accessOf(member.id) } }));
      return document({ data, links: { next: null } });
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
    // All or none, and nobody moves a member to where they get what the viewer does not hold.
    http.post(`${ORGANIZATION}/teams/:id/move-members`, async ({ request, params }) => {
      const id = String(params["id"]);
      const team = teams.find(id);
      if (team === undefined) return notFound();
      const { target, members: moved } = (await bodyOf(request)).data.relationships;
      const targetId = String(target.data.id);
      const ids = new Set((moved.data as Linkage[]).map((member) => member.id));
      const leaving = (members[id] ?? []).filter((member) => ids.has(member.id));
      if (teams.find(targetId) === undefined || targetId === id || leaving.length !== ids.size) {
        return refuse(422, "validation_failed", "Only direct members move, and to another team.");
      }
      const line = lineOf(targetId);
      const isRefused = assignments.some(
        (given) =>
          (given.subject.id === targetId ||
            (given.shouldIncludeSubteams === true && line.includes(given.subject.id))) &&
          !isHeld(given),
      );
      if (isRefused) return refuse(403, "permission_not_held", "You do not hold what the team gives.");
      const present = new Set((members[targetId] ?? []).map((member) => member.id));
      members[id] = (members[id] ?? []).filter((member) => !ids.has(member.id));
      members[targetId] = [
        ...(members[targetId] ?? []),
        ...leaving.filter((member) => !present.has(member.id)),
      ];
      return document({ data: team });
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
        if (kind === "permissions" && !access.permissions.includes(entry.id)) {
          return refuse(403, "permission_not_held", `You do not hold ${entry.id}.`);
        }
        if (
          kind === "roles" &&
          roles.find(entry.id)?.attributes?.["builtIn"] === "owner" &&
          !assigneesOf("roles", entry.id).some((assignee) => assignee.id === access.userId)
        ) {
          return refuse(403, "permission_not_held", "Only owners give or take the owner role.");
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
          shouldIncludeSubteams: entry.meta?.["shouldIncludeSubteams"] === true,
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
    // Nobody moves a team to where it inherits what they do not hold; any other change goes to the collection.
    http.patch(`${ORGANIZATION}/teams/:id`, async ({ request, params }) => {
      const parent = (await bodyOf(request.clone())).data?.relationships?.parent?.data;
      const current = lineOf(String(params["id"]));
      const added = lineOf(parent?.id).filter((id) => !current.includes(id));
      const isRefused = assignments.some(
        (given) => given.shouldIncludeSubteams === true && added.includes(given.subject.id) && !isHeld(given),
      );
      return isRefused ? refuse(403, "permission_not_held", "You do not hold what it inherits.") : undefined;
    }),
    // The list counts what each team holds; roles and permissions only for who may see access.
    http.get(`${ORGANIZATION}/teams`, ({ request }) => {
      dropDeletedMembers();
      const wanted = new URL(request.url).searchParams.get("filter[nameOrMember]")?.toLowerCase() ?? "";
      const isWanted = (resource: Resource | undefined): boolean =>
        resource !== undefined && searchTextOf(resource).toLowerCase().includes(wanted);
      const found = teams.items.filter(
        (team) =>
          isWanted(team) ||
          members[team.id]?.some(({ id }) => isWanted(users.find(id) ?? serviceAccounts.find(id))),
      );
      return list(
        found.map((team) => {
          const line = lineOf(team.id);
          const given = assignments.filter(
            ({ subject, shouldIncludeSubteams }) =>
              subject.id === team.id || (shouldIncludeSubteams === true && line.includes(subject.id)),
          );
          const idsOf = (kind: Assignment["kind"]) =>
            given.filter((entry) => entry.kind === kind).map((entry) => entry.id);
          const roleIds = new Set(idsOf("roles"));
          const conferred = [...roleIds].flatMap((id) => linkedIds(roles.find(id), "permissions"));
          const counts = {
            members: members[team.id]?.length ?? 0,
            subteams: teams.items.filter((other) => linkedIds(other, "parent")[0] === team.id).length,
            ...(access.permissions.includes("platform.view_access") && {
              roles: roleIds.size,
              permissions: new Set([...idsOf("permissions"), ...conferred]).size,
            }),
          };
          return { ...team, attributes: { ...team.attributes, counts } };
        }),
        request,
      );
    }),
    ...collection(`${ORGANIZATION}/teams`, teams),
    // The list counts who holds each role directly; everybody holds the built-in `member`.
    http.get(`${ORGANIZATION}/roles`, ({ request }) =>
      list(
        roles.items.map((role) => {
          if (role.attributes?.["builtIn"] === "member") return role;
          const held = assigneesOf("roles", role.id);
          const countOf = (type: string) => held.filter((assignee) => assignee.type === type).length;
          const assigneeCounts = {
            users: countOf("users"),
            teams: countOf("teams"),
            serviceAccounts: countOf("service-accounts"),
          };
          return { ...role, attributes: { ...role.attributes, assigneeCounts } };
        }),
        request,
      ),
    ),
    // Names of roles are unique, as the platform demands.
    http.post(`${ORGANIZATION}/roles`, async ({ request }) => {
      const name = (await bodyOf(request.clone())).data?.attributes?.name;
      if (!roles.items.some((role) => role.attributes?.["name"] === name)) return undefined;
      return refuse(409, "role_name_taken", "Another role has this name.");
    }),
    ...collection(`${ORGANIZATION}/roles`, roles),
    ...collection(`${ORGANIZATION}/permissions`, permissions),

    // Service accounts and their client credentials: at most two open, a key without private members.
    http.post(
      `${ORGANIZATION}/service-accounts/:id/service-account-credentials`,
      async ({ request, params }) => {
        const account = serviceAccounts.find(String(params["id"]));
        if (account === undefined) return notFound();
        const { attributes } = (await bodyOf(request)).data ?? {};
        const kind = attributes?.kind === "key" ? "key" : "secret";
        const publicKey = attributes?.publicKey;
        if ((kind === "key") !== (publicKey !== undefined) || (publicKey !== undefined && "d" in publicKey)) {
          return refuse(400, "invalid_request", "A key needs a public key, and a secret has none.");
        }
        const accountCredentials = (serviceAccountCredentials[account.id] ??= []);
        if (accountCredentials.length >= 2) {
          return refuse(409, "credential_limit_reached", "Two credentials are open.");
        }
        if (accountCredentials.some((credential) => credential.attributes?.["name"] === attributes?.name)) {
          return refuse(409, "name_taken", "The name is taken.");
        }
        createdCredentials += 1;
        const credential: Resource = {
          type: "service-account-credentials",
          id: `01900000-001d-76e6-8577-${String(createdCredentials).padStart(12, "0")}`,
          attributes: {
            kind,
            name: attributes?.name,
            publicKey: publicKey ?? null,
            lastUsedAt: null,
            createdAt: new Date().toISOString(),
          },
        };
        accountCredentials.push(credential);
        return document(
          {
            data: credential,
            ...(kind === "secret" ? { meta: { credential: "fcs_story_secret_shown_once" } } : {}),
          },
          { status: 201 },
        );
      },
    ),
    ...subList(`${ORGANIZATION}/service-accounts/:id/service-account-credentials`, (id) =>
      serviceAccounts.find(id) === undefined ? undefined : (serviceAccountCredentials[id] ??= []),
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

    // Customer services and the organization's certificate authority.
    certificateAuthorityHandler(),
    demoModeHandler(options.demoMode),
    demoContactHandler(),
    ...tourChoiceHandlers(persona.userId, options.tourChoice),
    ...logoHandlers(options.logo),
    ...collection(`${ORGANIZATION}/customer-services`, customerServices, ({ data }) => {
      const attributes = data?.attributes ?? {};
      const taken = customerServices.items.map((item) => String(item.attributes?.["slug"]));
      return (
        refusalOf(attributes, taken) ?? {
          resource: {
            type: "customer-services",
            attributes: {
              name: attributes.slug,
              ...attributes,
              status: attributes.status ?? "active",
              manifestState: "pending",
              manifestReason: null,
              manifestFetchedAt: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            relationships: { serviceAccount: { data: null } },
          },
        }
      );
    }),

    ...identityProviderHandlers(identityProviders, isSsoEnforced),
    // Customer modules.
    ...collection(`${ORGANIZATION}/customer-modules`, customerModules, ({ data }) => {
      const attributes = data?.attributes ?? {};
      const taken = customerModules.items.map((item) => String(item.attributes?.["slug"]));
      return (
        moduleRefusalOf(attributes, taken) ?? {
          resource: {
            type: "customer-modules",
            attributes: {
              description: "",
              ...attributes,
              status: attributes.status ?? "active",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        }
      );
    }),

    // Local modules of the signed-in user.
    ...collection(`${API}/auth/local-modules`, localModules, ({ data }) => {
      const attributes = data?.attributes ?? {};
      const taken = localModules.items.map((item) => String(item.attributes?.["slug"]));
      return (
        localModuleRefusalOf(attributes, taken) ?? {
          resource: {
            type: "local-modules",
            attributes: {
              isEnabled: true,
              ...attributes,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        }
      );
    }),

    // Webhooks.
    http.post(`${API}/webhook-subscriptions/:id/rotate-secret`, ({ params }) => {
      const found = subscriptions.find(String(params["id"]));
      if (found === undefined) return notFound();
      subscriptions.update(found, {});
      return document(
        { data: found, meta: { credential: "whsec_story_rotated" } },
        { etag: subscriptions.etagOf(found.id) },
      );
    }),
    ...collection(`${API}/webhook-subscriptions`, subscriptions, ({ data }) => ({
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
      meta: { credential: "whsec_story_shown_once" },
    })),
    http.post(`${API}/webhook-deliveries/:id/redeliver`, ({ params }) => {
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
    ...collection(`${API}/webhook-deliveries`, deliveries),
    ...secretHandlers(() => access.permissions, options),
  ];
}

/**
 * The logo of the organization, kept until the page is loaded again. As the platform does, a change needs
 * `If-Match` and answers the uploaded image drawn anew (`drawUploadedLogo`); it refuses the word "refused" in base64 as it refuses a damaged file, "limited" as at its limit.
 */
function logoHandlers(initial?: LogoFixture | "unavailable"): RequestHandler[] {
  let logo: IOrganizationLogoAttributes | undefined = initial === "unavailable" ? undefined : initial;
  let version = 1;
  const answer = () =>
    document(
      { data: { type: "logos", id: fixtures.organization.id, attributes: logo ?? { image: null } } },
      { etag: `"${version}"` },
    );
  return [
    http.get(`${ORGANIZATION}/logo`, () =>
      initial === "unavailable" ? refuse(503, "unavailable", "Service unavailable.") : answer(),
    ),
    http.patch(`${ORGANIZATION}/logo`, async ({ request }) => {
      if (request.headers.get("if-match") !== `"${version}"`) {
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      }
      const image = (await bodyOf(request)).data?.attributes?.image;
      if (image === btoa("refused")) {
        return refuse(422, "image_unreadable", "The file is damaged or too complex to be read.");
      }
      if (image === btoa("limited")) return refuse(429, "rate_limited", "Too many requests.");
      logo = typeof image === "string" ? await drawUploadedLogo(image) : undefined;
      version += 1;
      return answer();
    }),
  ];
}

/** `GET /organization/demo-mode`, `503` while the platform does not say the mode. */
function demoModeHandler(mode: IDemoModeState = { status: "inactive" }): RequestHandler {
  return http.get(`${ORGANIZATION}/demo-mode`, () => {
    if (mode.status === "unknown") return refuse(503, "unavailable", "Service unavailable.");
    const { status, ...active } = mode;
    const attributes = { offFeatures: [], ...active, isActive: status === "active" };
    return document({ data: { type: "demo-modes", id: fixtures.organization.id, attributes } });
  });
}

/** `POST /organization/demo-contact-requests`, `503` for webhooks; the features reported are kept on the page (`storyDemoContacts`), for the module tests. */
function demoContactHandler(): RequestHandler {
  Reflect.set(window, "storyDemoContacts", []);
  return http.post(`${ORGANIZATION}/demo-contact-requests`, async ({ request }) => {
    const feature = (await bodyOf(request)).data?.attributes?.["feature"];
    Reflect.set(window, "storyDemoContacts", [...Reflect.get(window, "storyDemoContacts"), feature]);
    if (feature === "platform.add_webhooks") return refuse(503, "unavailable", "Service unavailable.");
    return document(
      { data: { type: "demo-contact-requests", id: crypto.randomUUID(), attributes: { feature } } },
      { status: 201 },
    );
  });
}

/** `GET` and `PATCH /auth/me/tour-choice`; the answers the platform got are kept on the page (`storyTourChoices`), for the module tests. */
function tourChoiceHandlers(userId: string, initial: TourChoiceState = "never"): RequestHandler[] {
  let state = initial;
  Reflect.set(window, "storyTourChoices", []);
  const answer = () =>
    document(
      {
        data: {
          type: "tour-choices",
          id: userId,
          attributes: {
            isAsked: state === "asked" || state === "read-only",
            ...(state === "tour" || state === "exploration" ? { choice: state } : {}),
          },
        },
      },
      { etag: `"${state}"` },
    );
  return [
    http.get(`${API}/auth/me/tour-choice`, () =>
      state === "failing" ? refuse(503, "unavailable", "Service unavailable.") : answer(),
    ),
    http.patch(`${API}/auth/me/tour-choice`, async ({ request }) => {
      if (state === "never") return refuse(409, "conflict", "Only the owner of a demo is asked.");
      if (state === "read-only") return refuse(503, "unavailable", "Service unavailable.");
      if (request.headers.get("if-match") !== `"${state}"`)
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      const { data } = await bodyOf(request);
      state = data?.attributes?.["choice"] === "tour" ? "tour" : "exploration";
      Reflect.set(window, "storyTourChoices", [...Reflect.get(window, "storyTourChoices"), state]);
      return answer();
    }),
  ];
}

/**
 * The organization's identity providers: never an answer with the client secret, `409` `conflict` for a
 * second provider with the same issuer and client id, and `409` `identity_provider_required` when the last
 * active provider would go while single sign-on is enforced. Testing a provider passes every check.
 */
function identityProviderHandlers(store: Store, isSsoEnforced: () => boolean): RequestHandler[] {
  const path = `${API}/identity-providers`;
  const isLastActive = (id: string): boolean => {
    const active = store.items.filter((item) => item.attributes?.["status"] === "active");
    return isSsoEnforced() && active.length === 1 && active[0]?.id === id;
  };
  const lockedOut = () =>
    refuse(409, "identity_provider_required", "Single sign-on is enforced and needs an active provider.");
  const taken = (attributes: Record<string, unknown>, id?: string): boolean =>
    store.items.some(
      (item) =>
        item.id !== id &&
        item.attributes?.["issuer"] === attributes["issuer"] &&
        item.attributes?.["clientId"] === attributes["clientId"],
    );
  const conflict = () => refuse(409, "conflict", "A provider with this issuer and client id exists.");
  return [
    http.patch(`${path}/:id`, async ({ request, params }) => {
      const found = store.find(String(params["id"]));
      if (found === undefined) return notFound();
      if (!store.current(request, found.id))
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      const { clientSecret, ...attributes } = (await bodyOf(request)).data?.attributes ?? {};
      if (attributes.status === "disabled" && isLastActive(found.id)) return lockedOut();
      if (taken({ ...found.attributes, ...attributes }, found.id)) return conflict();
      const replaced = clientSecret === undefined ? {} : { clientSecretUpdatedAt: new Date().toISOString() };
      store.update(found, { attributes: { ...attributes, ...replaced } });
      return document({ data: found }, { etag: store.etagOf(found.id) });
    }),
    http.post(`${path}/:id/test`, ({ params }) => {
      const found = store.find(String(params["id"]));
      if (found === undefined) return notFound();
      const checks = ["discovery", "issuer", "endpoints", "signing_keys"].map((name) => ({
        name,
        isPassed: true,
        reason: null,
      }));
      return document({
        data: { type: "identity-provider-tests", id: found.id, attributes: { isPassed: true, checks } },
      });
    }),
    http.delete(`${path}/:id`, ({ params }) =>
      isLastActive(String(params["id"])) ? lockedOut() : undefined,
    ),
    ...collection(path, store, ({ data }) => {
      const { clientSecret: _secret, ...attributes } = data?.attributes ?? {};
      if (taken(attributes)) return conflict();
      const now = new Date().toISOString();
      return {
        resource: {
          type: "identity-providers",
          attributes: {
            scopes: ["openid", "email", "profile"],
            emailDomains: [],
            status: "active",
            ...attributes,
            redirectUri: fixtures.SSO_REDIRECT_URI,
            clientSecretUpdatedAt: now,
            createdAt: now,
            updatedAt: now,
          },
        },
      };
    }),
  ];
}
