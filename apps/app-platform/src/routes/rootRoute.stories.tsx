import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Root" } satisfies Meta;

export default meta;

/** The platform cannot be read: the console says so instead of starting. */
export const StartupError: RouteStoryObj = {
  parameters: {
    route: { path: "/", heading: "The console could not start" } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.get("*/api/platform/v1/auth/me", () => new HttpResponse(null, { status: 503 })),
          ...platformHandlers(),
        ],
      },
    },
  },
};
