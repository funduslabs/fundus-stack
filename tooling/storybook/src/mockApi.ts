import type { RequestHandler } from "msw";

/**
 * The handlers of a story: a list, or named lists, so a story replaces one
 * of its meta's lists by name and keeps the others (Storybook merges
 * parameters object by object, but replaces arrays).
 */
export type MockApiHandlers = readonly RequestHandler[] | Readonly<Record<string, readonly RequestHandler[]>>;

/** `parameters.mockApi` of a story. */
export interface MockApiParameter {
  readonly handlers?: MockApiHandlers;
}

/** What the loader needs of MSW's worker (browser) or server (Vitest). */
export interface MockApi {
  use(...handlers: RequestHandler[]): void;
  resetHandlers(): void;
}

declare global {
  /** Where `setupMockApi` of `@fundusstack/storybook/vitest` leaves its server for the loader. */
  // oxlint-disable-next-line no-var -- a global property, as `globalThis` holds it
  var fundusMockApi: MockApi | undefined;
}

/** What an unanswered network frame of MSW tells about itself. */
interface UnhandledFrame {
  readonly frame: { readonly protocol: string; readonly data: unknown };
  readonly defaults: { warn(): void; error(): void };
}

/**
 * Whether a frame no handler answered is a request of the page's API
 * (`/api/…`), which should have been: anything else (Storybook, Vite,
 * fonts) passes through unnoticed.
 */
export function isApiFrame({ frame }: UnhandledFrame): boolean {
  if (frame.protocol !== "http") return false;
  const { request } = frame.data as { readonly request: Request };
  return new URL(request.url).pathname.startsWith("/api/");
}

let started: Promise<MockApi> | undefined;

/** MSW's service worker, served by `mockServiceWorker()` of `@fundusstack/storybook/main`. */
async function startWorker(): Promise<MockApi> {
  const { setupWorker } = await import("msw/browser");
  const worker = setupWorker();
  await worker.start({
    quiet: true,
    // Relative, so a static Storybook works below any path (a CI artifact, a preview deployment).
    serviceWorker: { url: "./mockServiceWorker.js" },
    onUnhandledFrame: (unhandled) => {
      if (isApiFrame(unhandled)) unhandled.defaults.warn();
    },
  });
  return worker;
}

/** The story's handlers as one list, in the order given. */
export function handlersOf(parameter: MockApiParameter | undefined): RequestHandler[] {
  const handlers = parameter?.handlers;
  if (handlers === undefined) return [];
  return (Array.isArray(handlers) ? handlers : Object.values(handlers)).flat() as RequestHandler[];
}

/**
 * A Storybook loader (`loaders` of `.storybook/preview.tsx`) that answers
 * the story's API requests with `parameters.mockApi.handlers`, through
 * MSW: in the browser with its service worker, started once, in Vitest
 * with the server of `setupMockApi`. Every story starts with only its own
 * handlers. A request below `/api/` that no handler answers gets a warning
 * in Storybook and fails the test in Vitest.
 */
export async function mockApiLoader(context: { readonly parameters: Record<string, unknown> }): Promise<{}> {
  const api = globalThis.fundusMockApi ?? (await (started ??= startWorker()));
  api.resetHandlers();
  const handlers = handlersOf(context.parameters["mockApi"] as MockApiParameter | undefined);
  if (handlers.length > 0) api.use(...handlers);
  return {};
}
