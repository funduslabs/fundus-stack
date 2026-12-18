import type { components } from "@fundusstack/platform-sdk";
import { http, HttpResponse, type RequestHandler } from "msw";
import * as fixtures from "./platformFixtures.ts";

/** Any origin: Storybook's, jsdom's, or a static Storybook of an end-to-end run. */
const APPLICATIONS = "*/api/platform/v1/organization/applications";
const JSON_API = "application/vnd.api+json";

type Application = components["schemas"]["Applications"];

export interface ApplicationHandlersOptions {
  /** The applications, in the order the list answers them; those of the fixtures by default. */
  readonly applications?: readonly Application[];
  /** Applications per page, with `links.next`; all in one page by default. */
  readonly pageSize?: number;
  /** Every read of a further page fails (`503`) until `POST /__story/applications` recovers the platform. */
  readonly failFurtherPages?: boolean;
  /** The id of an application whose single read waits until `POST /__story/applications` releases it. */
  readonly holdReadOf?: string;
}

/**
 * What `POST /__story/applications` takes: a change of an application
 * meanwhile, the release of the held read, or that further pages are read again.
 */
interface StoryApplicationsControl {
  readonly change?: { readonly id: string; readonly attributes: Record<string, unknown> };
  readonly release?: boolean;
  readonly recover?: boolean;
}

/** A JSON:API document, with the `ETag` of a single resource. */
function document(body: Record<string, unknown>, init: { status?: number; etag?: string } = {}) {
  return HttpResponse.json(body, {
    status: init.status ?? 200,
    headers: { "content-type": JSON_API, ...(init.etag === undefined ? {} : { etag: init.etag }) },
  });
}

/** A JSON:API error document. */
function refuse(status: number, code: string) {
  return document({ errors: [{ status: String(status), code, detail: code }] }, { status });
}

/**
 * The applications of the platform API as MSW handlers for the stories
 * that need more than `platformHandlers.ts`: the list page by page
 * (`page[after]` is the position), filtered by `filter[status]`; one
 * application read with its `ETag`, which a read can be held for; and
 * `PATCH` with `If-Match`. A control of the stories only,
 * `POST /__story/applications`, changes an application meanwhile (a new
 * `ETag`), releases the held read or lets further pages be read. Put them before `platformHandlers`.
 */
export function applicationHandlers(options: ApplicationHandlersOptions = {}): RequestHandler[] {
  const applications = structuredClone([...(options.applications ?? fixtures.applications)]);
  const versions = new Map<string, number>();
  const etagOf = (id: string): string => `"${versions.get(id) ?? 1}"`;
  const change = (application: Application, attributes: Record<string, unknown>): void => {
    application.attributes = { ...application.attributes, ...attributes };
    versions.set(application.id, (versions.get(application.id) ?? 1) + 1);
  };
  let failFurtherPages = options.failFurtherPages === true;
  const hold: { release?: () => void } = {};
  const held = new Promise<void>((resolve) => {
    hold.release = resolve;
  });
  return [
    http.post("*/__story/applications", async ({ request }) => {
      const control = (await request.json()) as StoryApplicationsControl;
      const changed = applications.find((application) => application.id === control.change?.id);
      if (changed !== undefined && control.change !== undefined) change(changed, control.change.attributes);
      if (control.release === true) hold.release?.();
      if (control.recover === true) failFurtherPages = false;
      return new HttpResponse(null, { status: 204 });
    }),
    http.get(APPLICATIONS, ({ request }) => {
      const query = new URL(request.url).searchParams;
      const after = query.get("page[after]");
      if (after !== null && failFurtherPages) return refuse(503, "unavailable");
      const statuses = query.get("filter[status]")?.split(",");
      const matching = applications.filter(
        (application) => statuses === undefined || statuses.includes(String(application.attributes.status)),
      );
      const start = after === null ? 0 : Number(after);
      const end = start + (options.pageSize ?? matching.length);
      return document({
        data: matching.slice(start, end),
        links: {
          next:
            end < matching.length ? `/api/platform/v1/organization/applications?page[after]=${end}` : null,
        },
      });
    }),
    http.get(`${APPLICATIONS}/:id`, async ({ params }) => {
      const found = applications.find((application) => application.id === params["id"]);
      if (found === undefined) return refuse(404, "not_found");
      if (found.id === options.holdReadOf) await held;
      return document({ data: found }, { etag: etagOf(found.id) });
    }),
    http.patch(`${APPLICATIONS}/:id`, async ({ request, params }) => {
      const found = applications.find((application) => application.id === params["id"]);
      if (found === undefined) return refuse(404, "not_found");
      if (request.headers.get("if-match") !== etagOf(found.id)) return refuse(412, "precondition_failed");
      const body = (await request.json()) as { data: { attributes: Record<string, unknown> } };
      change(found, body.data.attributes);
      return document({ data: found }, { etag: etagOf(found.id) });
    }),
  ];
}
