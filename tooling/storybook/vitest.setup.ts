import type { SetupServer } from "msw/node";
import { setupMockApi } from "./src/vitest.ts";

export const mockApi: SetupServer = setupMockApi();

// jsdom has no scrolling; the router restores the scroll position on navigation.
if (typeof window !== "undefined") window.scrollTo = () => {};
