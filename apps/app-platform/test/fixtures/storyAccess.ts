import { http, HttpResponse, type RequestHandler } from "msw";
import type * as fixtures from "./platformFixtures.ts";
import { moduleOf, organization, type Persona } from "./platformFixtures.ts";

/** The open realtime channels (`/events`) of a story's platform. */
export type Channels = Set<ReadableStreamDefaultController<Uint8Array>>;

/**
 * The session a story's platform answers, which the module tests of access
 * watching change while the console runs: the permissions, the user, a
 * failing, slow or stalled `GET /auth/me`, the tenant's modules and whether they
 * can be read.
 */
export interface StoryAccess {
  permissions: string[];
  userId: string;
  /** The status `GET /auth/me` fails with (`401`, `404`, `503`); none by default. */
  failure?: number;
  /** `GET /auth/me` never answers. */
  stalled: boolean;
  /** How long `GET /auth/me` takes to answer what it read when asked; `0` by default. */
  delayMs: number;
  modules: typeof fixtures.modules;
  /** The status `GET /organization/modules` fails with; none by default. */
  modulesFailure?: number;
}

/** What `POST /__story/access` takes: the changes, and the event to announce on every open channel. */
interface StoryAccessChange extends Partial<Omit<StoryAccess, "modules">> {
  readonly modules?: readonly string[];
  readonly announce?: string;
}

/** The session of `persona` with `modules`, as the story starts. */
export function storyAccess(persona: Persona, modules: typeof fixtures.modules): StoryAccess {
  return {
    permissions: [...persona.permissions],
    userId: persona.userId,
    stalled: false,
    delayMs: 0,
    modules,
  };
}

/**
 * A control of the stories only: `POST /__story/access` changes `access`
 * (`modules` lists the given slugs, known or new) and,
 * with `announce`, sends an event of that type on every open channel, as
 * the platform announces a change of access.
 */
export function storyAccessHandler(access: StoryAccess, channels: Channels): RequestHandler {
  const all = [...access.modules];
  let announced = 0;
  return http.post("*/__story/access", async ({ request }) => {
    const { announce, modules, ...change } = (await request.json()) as StoryAccessChange;
    Object.assign(access, change);
    if (modules !== undefined) {
      access.modules = modules.map(
        (slug, position) => all.find(({ id }) => id === slug) ?? moduleOf(slug, slug, position),
      );
    }
    if (announce !== undefined) {
      announced += 1;
      const event = {
        id: `01900000-0023-7000-8000-${String(announced).padStart(12, "0")}`,
        type: announce,
        tenantId: organization.id,
        occurredAt: new Date().toISOString(),
        data: {},
      };
      const message = new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
      for (const channel of channels) channel.enqueue(message);
    }
    return new HttpResponse(null, { status: 204 });
  });
}
