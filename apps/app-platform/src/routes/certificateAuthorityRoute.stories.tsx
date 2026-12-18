import type { Meta } from "@storybook/react-vite";
import { ADMIN } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Certificate authority" } satisfies Meta;

export default meta;

/** The certificate of the organization's own authority, which the servers of its customer services trust. */
export const CertificateAuthority = at({
  path: "/organization/certificate-authority",
  heading: "Certificate authority",
});

export const CertificateAuthorityInGerman = at(
  { path: "/organization/certificate-authority", heading: "Zertifizierungsstelle" },
  { persona: { ...ADMIN, locale: "de" } },
);
