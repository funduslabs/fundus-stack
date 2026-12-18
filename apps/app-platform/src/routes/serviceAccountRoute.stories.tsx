import type { Meta } from "@storybook/react-vite";
import { MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Service account" } satisfies Meta;

export default meta;

export const ServiceAccount = at({
  path: "/organization/service-accounts/01900000-0004-7636-8900-000000000000",
  heading: "ci",
});

/** The suspended account `nightly`. */
export const SuspendedServiceAccount = at({
  path: "/organization/service-accounts/01900000-0004-76e6-8967-68746c790000",
  heading: "nightly",
});

/** A member sees the account in the directory, without what needs more permissions. */
export const ServiceAccountAsMember = at(
  { path: "/organization/service-accounts/01900000-0004-7636-8900-000000000000", heading: "ci" },
  { persona: MEMBER },
);
