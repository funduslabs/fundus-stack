import { defineModule, definePlugin, type IModule, platformUrlSources } from "@fundusstack/module-sdk";
import { http, HttpResponse, type HttpHandler } from "msw";

/** Where the service of the module `partners` lists its addresses. */
const ADDRESSES = "/api/partners/v1/addresses";

/** A module with a source whose addresses its service lists, each behind a client certificate. */
export const partners: IModule = defineModule({
  slug: "partners",
  version: "1.0.0",
  plugins: [
    definePlugin(platformUrlSources, {
      meta: { title: { en: "Partner systems", de: "Partnersysteme" }, isClientCertificateRequired: true },
      load:
        async () =>
        async ({ fetch, signal }) => {
          const response = await fetch(ADDRESSES, { signal });
          return response.json();
        },
    }),
  ],
});

/** A module with a source of its own, with one address. */
export const warehouses: IModule = defineModule({
  slug: "warehouses",
  version: "1.0.0",
  plugins: [
    definePlugin(platformUrlSources, {
      meta: { title: { en: "Warehouses", de: "Lager" } },
      load: async () => async () => ({
        addresses: [{ name: "Bremen", url: "https://bremen.example.com", canBeChosen: true }],
      }),
    }),
  ],
});

/** The answer of the service of `partners`; what it lists by default. */
export function partnersHandler(content: object = PARTNERS): HttpHandler {
  return http.get(`*${ADDRESSES}`, () => HttpResponse.json(content));
}

/** The service of `partners` does not answer. */
export function partnersFailure(): HttpHandler {
  return http.get(`*${ADDRESSES}`, () => new HttpResponse(null, { status: 503 }));
}

/** Two addresses, one that cannot be chosen, and the URL below which every URL belongs to the source. */
const PARTNERS = {
  addresses: [
    {
      name: "Orders",
      description: "The order system in Hamburg",
      url: "https://partners.example.com/orders",
      canBeChosen: true,
      managePath: "/partners/orders",
    },
    { name: "Stock", url: "https://partners.example.com/stock", canBeChosen: true },
    { name: "Archive", url: "https://partners.example.com/archive", canBeChosen: false },
  ],
  baseUrls: ["https://partners.example.com"],
} as const;
