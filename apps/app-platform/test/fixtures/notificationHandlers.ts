import { http, HttpResponse, type RequestHandler } from "msw";
import { organization } from "./platformFixtures.ts";

/** Any origin: Storybook's, jsdom's, or a static Storybook of an end-to-end run. */
const API = "*/api/platform/v1";
const JSON_API = "application/vnd.api+json";

/** A notification as the fake keeps it, in English only. */
interface NotificationRecord {
  readonly id: string;
  readonly eventType: string;
  readonly title: string;
  readonly body: string;
  readonly link?: string;
  isRead: boolean;
  readonly createdAt: string;
  /** Bumped by every change, for the `ETag`. */
  version: number;
}

/** What `notificationHandlers` serve. */
export interface NotificationHandlersOptions {
  /** The notifications of the signed-in user; `seeded` (default), `none`, or `failing` for an API that answers `500`. */
  readonly notifications?: "seeded" | "none" | "failing";
}

/** What the old notifications of the stories are about, newest first; each fourth has no page. */
const SUBJECTS = [
  [
    "notes.notebook.shared",
    "Grace shared “Quarterly plan” with you",
    "You can read and comment.",
    "/notes/notebooks",
  ],
  [
    "mcp-gateway.server.approved",
    "Server “GitHub” was approved",
    "Your team may connect to it now.",
    "/mcp-gateway/servers",
  ],
  [
    "connector.sync.failed",
    "Sync of “CRM” failed",
    "The source did not answer within 30 seconds.",
    "/connector/syncs",
  ],
  ["notes.notebook.archived", "“Onboarding” was archived", "It stays readable for 90 days.", undefined],
] as const;

/** 23 notifications, the newest three unread, one per hour before 5 December 2026, 10:00. */
function seededNotifications(): NotificationRecord[] {
  return Array.from({ length: 23 }, (_, index) => {
    const [eventType, title, body, link] = SUBJECTS[index % SUBJECTS.length] ?? SUBJECTS[0];
    return {
      id: `01900000-0020-7000-8000-${String(index + 1).padStart(12, "0")}`,
      eventType,
      title: index < SUBJECTS.length ? title : `${title} (${index + 1})`,
      body,
      ...(link === undefined ? {} : { link }),
      isRead: index >= 3,
      createdAt: new Date(Date.UTC(2026, 11, 5, 10 - index)).toISOString(),
      version: 1,
    };
  });
}

/** The `notifications` resource of a record. */
function resourceOf(record: NotificationRecord) {
  const { id, version: _version, ...attributes } = record;
  return {
    type: "notifications",
    id,
    attributes,
    links: { self: `/api/platform/v1/auth/notifications/${id}` },
  };
}

/** A JSON:API document, with the `ETag` of a single notification. */
function document(body: unknown, etag?: string) {
  return HttpResponse.json(body as Record<string, unknown>, {
    headers: { "content-type": JSON_API, ...(etag === undefined ? {} : { etag }) },
  });
}

/** A JSON:API error document. */
function refuse(status: number, code: string) {
  return HttpResponse.json(
    { errors: [{ status: String(status), code, detail: code }] },
    { status, headers: { "content-type": JSON_API } },
  );
}

/** One page of `records`: `filter[isRead]`, newest first (`sort=createdAt` oldest first), `page[size]` and `page[after]`. */
function pageOf(records: readonly NotificationRecord[], request: Request) {
  const query = new URL(request.url).searchParams;
  const read = query.get("filter[isRead]");
  const matching = records
    .filter((record) => read === null || String(record.isRead) === read)
    .toSorted(
      (a, b) => (query.get("sort") === "createdAt" ? 1 : -1) * a.createdAt.localeCompare(b.createdAt),
    );
  const size = Number(query.get("page[size]") ?? 50);
  const start = Number(query.get("page[after]") ?? 0);
  const items = matching.slice(start, start + size);
  const next = start + size < matching.length ? `?page[after]=${start + size}` : null;
  return document({ data: items.map(resourceOf), links: { next } });
}

/**
 * The signed-in user's notifications (`/auth/notifications`) and the
 * realtime channel (`/events`) as the platform serves them, with a control
 * of the stories only: `POST /__story/notifications` adds a new unread
 * notification, and with `{ "announce": true }` also announces it as
 * `platform.notification.created` on every open channel. Without the
 * announcement it stands for one whose event the channel lost.
 * `GET /__story/channels` answers how many channels are open. `channels`
 * holds them, for the other controls that announce events.
 */
export function notificationHandlers(
  options: NotificationHandlersOptions = {},
  channels: Set<ReadableStreamDefaultController<Uint8Array>> = new Set(),
): RequestHandler[] {
  const records =
    options.notifications === "seeded" || options.notifications === undefined ? seededNotifications() : [];
  const failing = options.notifications === "failing";
  const find = (id: unknown) => records.find((record) => record.id === id);
  const etagOf = (record: NotificationRecord) => `"${record.version}"`;
  let added = 0;
  return [
    http.get(`${API}/auth/notifications`, ({ request }) =>
      failing ? refuse(500, "internal") : pageOf(records, request),
    ),
    http.get(`${API}/auth/notifications/:id`, ({ params }) => {
      const record = find(params["id"]);
      return record === undefined
        ? refuse(404, "not_found")
        : document({ data: resourceOf(record) }, etagOf(record));
    }),
    http.patch(`${API}/auth/notifications/:id`, async ({ request, params }) => {
      const record = find(params["id"]);
      if (record === undefined) return refuse(404, "not_found");
      if (request.headers.get("if-match") !== etagOf(record)) return refuse(412, "precondition_failed");
      const { data } = (await request.json()) as { data?: { attributes?: { isRead?: boolean } } };
      const read = data?.attributes?.isRead;
      if (typeof read === "boolean" && read !== record.isRead) {
        record.isRead = read;
        record.version += 1;
      }
      return document({ data: resourceOf(record) }, etagOf(record));
    }),
    // The channel stays open; the stories' control writes to it.
    http.get(`${API}/events`, () => {
      let own: ReadableStreamDefaultController<Uint8Array> | undefined;
      const stream = new ReadableStream<Uint8Array>({
        start: (controller) => {
          own = controller;
          channels.add(controller);
          controller.enqueue(new TextEncoder().encode(": open\n\n"));
        },
        cancel: () => {
          if (own !== undefined) channels.delete(own);
        },
      });
      return new HttpResponse(stream, { headers: { "content-type": "text/event-stream" } });
    }),
    http.get("*/__story/channels", () => HttpResponse.json({ open: channels.size })),
    http.post("*/__story/notifications", async ({ request }) => {
      const { announce } = (await request.json()) as { announce?: boolean };
      added += 1;
      const record: NotificationRecord = {
        id: `01900000-0021-7000-8000-${String(added).padStart(12, "0")}`,
        eventType: "notes.notebook.shared",
        title: `Linus shared “Release notes ${added}” with you`,
        body: "You can read and comment.",
        link: "/notes/shared",
        isRead: false,
        createdAt: new Date().toISOString(),
        version: 1,
      };
      records.push(record);
      if (announce === true) {
        const event = {
          id: `01900000-0022-7000-8000-${String(added).padStart(12, "0")}`,
          type: "platform.notification.created",
          tenantId: organization.id,
          occurredAt: record.createdAt,
          data: { notificationId: record.id },
        };
        const message = new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
        for (const channel of channels) channel.enqueue(message);
      }
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
