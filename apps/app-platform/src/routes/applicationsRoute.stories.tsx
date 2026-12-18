import type { Meta } from "@storybook/react-vite";
import {
  applicationHandlers,
  type ApplicationHandlersOptions,
} from "../../test/fixtures/applicationHandlers.ts";
import { applications, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Applications" } satisfies Meta;

export default meta;

const ROUTE: RouteParameter = { path: "/organization/applications", heading: "Applications" };

/** The applications of `applicationHandlers.ts` with `options`, before the rest of the platform. */
function withApplications(options: ApplicationHandlersOptions = {}): RouteStoryObj {
  return {
    parameters: {
      route: ROUTE,
      mockApi: { handlers: { platform: [...applicationHandlers(options), ...platformHandlers()] } },
    },
  };
}

export const Applications = at(ROUTE);

/** An application the command menu opens: its list, searched for its name. */
export const ApplicationsSearched = at({
  path: "/organization/applications?search=Claude",
  heading: "Applications",
});

/** One application per page; further pages cannot be read until the test lets them. */
export const ApplicationsPageByPage = withApplications({ pageSize: 1, failFurtherPages: true });

/** The read of Claude Desktop before the question answers only when the test releases it. */
export const ApplicationsAnsweringLate = withApplications({
  holdReadOf: "01900000-0011-7636-8c61-756465000000",
});

/** Applications in use, which the test changes while the console asks about them. */
export const ApplicationsInUse = withApplications();

/** A native app, which redirects to a scheme of its own instead of a host. */
export const NativeApplication = withApplications({
  applications: applications.slice(0, 1).map((application) => ({
    ...application,
    attributes: { ...application.attributes, redirectUris: ["com.example.app:/oauth/callback"] },
  })),
});

export const ApplicationsAsMember = at(ROUTE, { persona: MEMBER });
