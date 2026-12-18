import type { Meta } from "@storybook/react-vite";
import { ADMIN } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Service accounts" } satisfies Meta;

export default meta;

export const ServiceAccounts = at({ path: "/organization/service-accounts", heading: "Service accounts" });

export const CreateServiceAccount = at({
  path: "/organization/service-accounts?action=create",
  heading: "Service accounts",
  dialog: "Create service account",
});

export const ServiceAccountsInGerman = at(
  { path: "/organization/service-accounts", heading: "Dienstkonten" },
  { persona: { ...ADMIN, locale: "de" } },
);
