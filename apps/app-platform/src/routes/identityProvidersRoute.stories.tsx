import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { IN_DEMO, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Identity providers" } satisfies Meta;

export default meta;

const PROVIDERS = "*/api/platform/v1/identity-providers";
const PATH = "/organization/identity-providers";

/** A JSON:API document of the platform. */
function jsonApi(body: Record<string, unknown>, status = 200): Response {
  return HttpResponse.json(body, { status, headers: { "content-type": "application/vnd.api+json" } });
}

export const IdentityProviders = at({ path: PATH, heading: "Identity Providers" });

export const AddIdentityProvider = at({
  path: `${PATH}?action=create`,
  heading: "Identity Providers",
  dialog: "Add Identity Provider",
});

/** Without `platform.manage_identity_providers` the page is not found. */
export const IdentityProvidersAsMember = at({ path: PATH, heading: "Page Not Found" }, { persona: MEMBER });

/** An organization without providers; the one it adds opens as usual. */
export const IdentityProvidersEmpty: RouteStoryObj = {
  parameters: {
    route: { path: PATH, heading: "Identity Providers" } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.get(PROVIDERS, () => jsonApi({ data: [], links: { next: null } })),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** The platform refuses to read the list: the permission was taken away meanwhile. */
export const IdentityProvidersLoadFailed: RouteStoryObj = {
  parameters: {
    route: { path: PATH, heading: "Identity Providers" } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.get(PROVIDERS, () =>
            jsonApi({ errors: [{ status: "403", code: "forbidden", detail: "Forbidden." }] }, 403),
          ),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** The platform refuses the issuer: discovery found no OpenID Connect provider there. */
export const AddIdentityProviderIssuerRefused: RouteStoryObj = {
  parameters: {
    route: {
      path: `${PATH}?action=create`,
      heading: "Identity Providers",
      dialog: "Add Identity Provider",
    } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.post(PROVIDERS, () =>
            jsonApi(
              {
                errors: [
                  {
                    status: "422",
                    code: "validation_failed",
                    detail: "The issuer is not an OpenID Connect provider.",
                    source: { pointer: "/data/attributes/issuer" },
                  },
                ],
              },
              422,
            ),
          ),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** A demo: no provider can be added, also not through the address. */
export const IdentityProvidersInDemo = at(
  { path: `${PATH}?action=create`, heading: "Identity Providers" },
  IN_DEMO,
);
