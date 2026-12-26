import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JSX } from "react";
import { PlatformProvider, usePlatform } from "./PlatformContext.tsx";
import { createTestPlatform } from "./services/createTestPlatform.ts";

/** A module component that shows who it runs for. */
function Principal(): JSX.Element {
  const { principal, tenant, module } = usePlatform();
  return <p>{`${principal.displayName} of ${tenant.name} in ${module.slug}`}</p>;
}

const meta: Meta<typeof PlatformProvider> = {
  title: "Host/PlatformProvider",
  parameters: { layout: "padded" },
  component: PlatformProvider,
  render: () => (
    <PlatformProvider
      platform={createTestPlatform({ tenant: { name: "Acme" }, module: { slug: "x-notes" } }).platform}
    >
      <Principal />
    </PlatformProvider>
  ),
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The platform object of a module, as the host gives it to every page and plugin of the module. */
export const Default: IStory = {};
