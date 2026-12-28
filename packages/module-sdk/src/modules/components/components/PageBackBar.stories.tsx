import type { Meta, StoryObj } from "@storybook/react-vite";
import { Page } from "./Page.tsx";
import { PageBackBar } from "./PageBackBar.tsx";

const meta: Meta<typeof PageBackBar> = {
  title: "Layouts/PageBackBar",
  component: PageBackBar,
  parameters: { layout: "fullscreen" },
  args: { label: "Roles", link: <a href="#roles" aria-label="Roles" /> },
  decorators: [(Story) => <Page>{Story()}</Page>],
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The way back to the parent page, before the page has a header. */
export const Default: IStory = {};

/** The name of the page joins once its heading is out of view. */
export const WithTitle: IStory = { args: { title: "Auditor" } };
