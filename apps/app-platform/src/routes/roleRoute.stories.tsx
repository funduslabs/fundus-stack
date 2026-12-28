import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";
import { testId } from "../../test/fixtures/testId.ts";

const meta = { ...routeMeta, title: "Routes/Role" } satisfies Meta;

export default meta;

export const Role = at({
  path: "/organization/roles/01900000-0002-7617-8564-69746f720000",
  heading: "Auditor",
});

/** The built-in owner: its permissions cannot change. */
export const OwnerRole = at({
  path: "/organization/roles/01900000-0002-76f7-876e-657200000000",
  heading: "Owner",
});

/** The built-in member, which every active user holds. */
export const MemberRole = at({
  path: "/organization/roles/01900000-0002-76d6-856d-626572000000",
  heading: "Member",
});

/** A role that users, teams and service accounts hold. */
export const RoleWithManyAssignees = at({
  path: "/organization/roles/01900000-0002-76e6-8f74-6573ceaca33f",
  heading: "Notes editor",
});

/** A role with a long name and description. */
export const RoleWithLongName = at({
  path: `/organization/roles/${testId(0x02, 2)}`,
  heading: "Data protection coordinator for Germany, Austria and Switzerland",
});

/** A role that nobody holds yet, without a description. */
export const RoleWithoutAssignees = at({
  path: `/organization/roles/${testId(0x02, 3)}`,
  heading: "Contractor",
});
