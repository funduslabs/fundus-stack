import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { ADMIN, IN_DEMO, MEMBER, modulesWithUrlSource } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Secret sources" } satisfies Meta;

export default meta;

const PATH = "/organization/secrets/sources";

/** One source that answers and one that does not. */
export const SecretSources = at({ path: PATH, heading: "Secret Sources" });

/** The form of a new source, as the command menu opens it. */
export const CreateSecretSource = at({
  path: `${PATH}?action=create`,
  heading: "Secret Sources",
  dialog: "New Source",
});

/** Without `platform.manage_secrets` the page is not found. */
export const SecretSourcesAsMember = at({ path: PATH, heading: "Page Not Found" }, { persona: MEMBER });

/** The page in German. */
export const SecretSourcesInGerman = at(
  { path: PATH, heading: "Secret-Quellen" },
  { persona: { ...ADMIN, locale: "de" } },
);

/** An organization without a source. */
export const SecretSourcesEmpty: RouteStoryObj = {
  parameters: {
    route: { path: PATH, heading: "Secret Sources" } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.get("*/api/platform/v1/secret-sources", () =>
            HttpResponse.json(
              { data: [], links: { next: null } },
              { headers: { "content-type": "application/vnd.api+json" } },
            ),
          ),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** With a module that offers addresses for the URL. */
export const CreateSecretSourceWithUrlSource = at(
  { path: `${PATH}?action=create`, heading: "Secret Sources", dialog: "New Source" },
  { modules: modulesWithUrlSource },
);

/** A demo: no source can be registered, also not through the address. */
export const SecretSourcesInDemo = at({ path: `${PATH}?action=create`, heading: "Secret Sources" }, IN_DEMO);
