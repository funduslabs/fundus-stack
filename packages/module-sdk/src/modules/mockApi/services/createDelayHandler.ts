import type { RequestHandler } from "msw";
import type { IMockApiDelay } from "../interfaces/IMockApiDelay.ts";

/**
 * A handler that holds every request below `/api/` for a random time and answers none of them, so the
 * handlers after it do: pages show their loading states as they do with a real API.
 * @param range The shortest and the longest time.
 * @returns The handler, to put in front of the others.
 */
export async function createDelayHandler({ min, max }: IMockApiDelay): Promise<RequestHandler> {
  // Imported when it runs, because `msw` is an optional peer (see `startWorker`).
  const { delay, http } = await import(/* webpackIgnore: true */ "msw");
  return http.all("*/api/*", async () => {
    await delay(min + Math.random() * (max - min));
  });
}
