import type { SetupServer } from "msw/node";
import { setupMockApi } from "./src/vitest.ts";

export const mockApi: SetupServer = setupMockApi();
