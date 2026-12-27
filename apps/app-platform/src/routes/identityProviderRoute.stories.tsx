import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse, type RequestHandler } from "msw";
import { ADMIN, IN_DEMO, type Persona } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Identity provider" } satisfies Meta;

export default meta;

const API = "*/api/platform/v1";
const PATH = "/organization/identity-providers";
/** The provider the organization signs in with. */
const ENTRA = "01900000-0010-7656-8e74-726100000000";
/** A provider that is switched off. */
const OKTA = "01900000-0010-7666-8f6b-746100000000";
const GERMAN: Persona = { ...ADMIN, locale: "de" };

/** A JSON:API document of the platform. */
function jsonApi(body: Record<string, unknown>, status = 200): Response {
  return HttpResponse.json(body, { status, headers: { "content-type": "application/vnd.api+json" } });
}

/** A story at `route` whose platform answers `handlers` first. */
function answering(route: RouteParameter, handlers: RequestHandler[]): RouteStoryObj {
  return { parameters: { route, mockApi: { handlers: { platform: [...handlers, ...platformHandlers()] } } } };
}

export const IdentityProvider = at({ path: `${PATH}/${ENTRA}`, heading: "Kestrel Entra ID" });

/** A provider that is not offered at sign-in. */
export const IdentityProviderDisabled = at({ path: `${PATH}/${OKTA}`, heading: "Partner Okta" });

/** The page in German. */
export const IdentityProviderInGerman = at(
  { path: `${PATH}/${ENTRA}`, heading: "Kestrel Entra ID" },
  { persona: GERMAN },
);

/** Single sign-on is enforced and this is the last active provider: disabling or deleting it is refused. */
export const IdentityProviderRequired = answering(
  { path: `${PATH}/${ENTRA}`, heading: "Kestrel Entra ID" },
  (["patch", "delete"] as const).map((method) =>
    http[method](`${API}/identity-providers/:id`, () =>
      jsonApi(
        {
          errors: [
            {
              status: "409",
              code: "identity_provider_required",
              detail: "Single sign-on is enforced and needs an active provider.",
            },
          ],
        },
        409,
      ),
    ),
  ),
);

/** A provider that does not exist. */
export const IdentityProviderNotFound = at({
  path: `${PATH}/01900000-0010-7676-8f6e-650000000000`,
  heading: "Identity Providers",
});

/** The provider's discovery document names another issuer, and its key set has no signing key. */
export const IdentityProviderTestFailed = answering(
  { path: `${PATH}/${ENTRA}`, heading: "Kestrel Entra ID" },
  [
    http.post(`${API}/identity-providers/:id/test`, ({ params }) =>
      jsonApi({
        data: {
          type: "identity-provider-tests",
          id: String(params["id"]),
          attributes: {
            isPassed: false,
            checks: [
              { name: "discovery", isPassed: true, reason: null },
              { name: "issuer", isPassed: false, reason: "issuer_mismatch" },
              { name: "endpoints", isPassed: true, reason: null },
              { name: "signing_keys", isPassed: false, reason: "no_signing_keys" },
            ],
          },
        },
      }),
    ),
  ],
);

/** The provider cannot be reached: the checks that need its discovery document are not checked. */
export const IdentityProviderTestUnreachable = answering(
  { path: `${PATH}/${ENTRA}`, heading: "Kestrel Entra ID" },
  [
    http.post(`${API}/identity-providers/:id/test`, ({ params }) =>
      jsonApi({
        data: {
          type: "identity-provider-tests",
          id: String(params["id"]),
          attributes: {
            isPassed: false,
            checks: [
              { name: "discovery", isPassed: false, reason: "unreachable" },
              { name: "issuer", isPassed: false, reason: "not_checked" },
              { name: "endpoints", isPassed: false, reason: "not_checked" },
              { name: "signing_keys", isPassed: false, reason: "not_checked" },
            ],
          },
        },
      }),
    ),
  ],
);

/** A demo: the provider can be read and deleted, not changed or tested. */
export const IdentityProviderInDemo = at({ path: `${PATH}/${ENTRA}`, heading: "Kestrel Entra ID" }, IN_DEMO);
