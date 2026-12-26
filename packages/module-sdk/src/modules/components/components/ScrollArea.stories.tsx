import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from "./ScrollArea.tsx";

const meta: Meta<typeof ScrollArea> = {
  title: "Data display/ScrollArea",
  component: ScrollArea,
};

export default meta;
type IStory = StoryObj<typeof meta>;

function tools(): readonly string[] {
  return Array.from({ length: 40 }, (_, index) => `tool_${String(index + 1).padStart(2, "0")}`);
}

export const Default: IStory = {
  render: () => (
    <ScrollArea
      className="h-64 w-56 rounded-lg border border-border bg-surface"
      tabIndex={0}
      aria-label="Tools"
    >
      <ul className="p-2">
        {tools().map((tool) => (
          <li key={tool} className="rounded-md px-2 py-1 font-mono text-sm text-fg-muted hover:bg-hover">
            {tool}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
};
