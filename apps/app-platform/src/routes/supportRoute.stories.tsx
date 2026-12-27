import type { Meta } from "@storybook/react-vite";
import { ADMIN } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Support" } satisfies Meta;

export default meta;

export const Support = at({ path: "/organization/support", heading: "Support" });

export const SupportInGerman = at(
  { path: "/organization/support", heading: "Support" },
  { persona: { ...ADMIN, locale: "de" } },
);
