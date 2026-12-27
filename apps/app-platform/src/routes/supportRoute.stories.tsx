import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER, modulesWithSupport } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Support" } satisfies Meta;

export default meta;

const MAIL = "mailto:it-help@kestrel.example";

/** The query of a link to the page that starts a request. */
const REQUEST = "?subject=Import%20failed&message=Import%2042%20stopped.";

/** A module provides the help: its page, with the texts of the address. */
export const Support = at(
  { path: `/support${REQUEST}`, heading: "Support" },
  { modules: modulesWithSupport },
);

/** Every user has the page, not only the administration. */
export const SupportAsMember = at(
  { path: "/support", heading: "Support" },
  { modules: modulesWithSupport, persona: MEMBER },
);

export const SupportInGerman = at(
  { path: "/support", heading: "Support" },
  { modules: modulesWithSupport, persona: { ...ADMIN, locale: "de" } },
);

/** A mail address of the installation: "Support" in the user menu is that link. */
export const MenuWithMail = at({ path: "/", heading: "Welcome, Ada" }, { supportUrl: MAIL });

/** With a contact link there is no page, so the address is not found. */
export const PageWithLink = at({ path: "/support", heading: "Page Not Found" }, { supportUrl: MAIL });

/** Without a module and a contact link there is no help, so the address is not found. */
export const WithoutSupport = at({ path: "/support", heading: "Page Not Found" });

/** An address that opens the help above its page, with the texts it carries. */
export const DialogOfAnAddress = at(
  {
    path: "/organization/users?support=open&supportSubject=Import%20failed&supportMessage=Import%2042%20stopped.",
    heading: "Users",
    dialog: "Support",
  },
  { modules: modulesWithSupport },
);

/** The same address in an installation with a contact link: the page alone. */
export const AddressWithLink = at(
  { path: "/organization/users?support=open&supportSubject=Import%20failed", heading: "Users" },
  { supportUrl: MAIL },
);

/** The same address in an installation without help: the page alone. */
export const AddressWithoutSupport = at({
  path: "/organization/users?support=open&supportSubject=Import%20failed",
  heading: "Users",
});

/** A chat of the installation: "Support" in the user menu leads there. */
export const MenuWithChat = at(
  { path: "/", heading: "Welcome, Ada" },
  { supportUrl: "https://teams.example.com/l/chat/0/0?users=it-help@kestrel.example" },
);
