import type { Meta, StoryObj } from "@storybook/react-vite";
import { DescriptionListSkeleton } from "./DescriptionListSkeleton.tsx";
import { FieldSkeleton } from "./FieldSkeleton.tsx";
import { ListSkeleton } from "./ListSkeleton.tsx";
import { Skeleton } from "./Skeleton.tsx";
import { SkeletonGroup } from "./SkeletonGroup.tsx";
import { TileGridSkeleton } from "./TileGridSkeleton.tsx";

const meta: Meta<typeof Skeleton> = {
  title: "Components/Skeleton",
  component: Skeleton,
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const ListItem: IStory = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  ),
};

/** The ready-made shapes: a list, properties, fields and tiles. */
export const Shapes: IStory = {
  render: () => (
    <SkeletonGroup label="Loading" className="flex max-w-2xl flex-col gap-8">
      <ListSkeleton hasDescription className="gap-3" />
      <DescriptionListSkeleton
        items={[
          { term: "Status", shape: "badge" },
          { term: "Client ID", shape: "code" },
          { term: "Owner", shape: "icon-with-text" },
          { term: "Roles", shape: "badges" },
          { term: "Folders", shape: "number" },
          { term: "Created" },
        ]}
      />
      <FieldSkeleton label="Name" description="Shown in the navigation." />
      <TileGridSkeleton count={4} footer="code" />
    </SkeletonGroup>
  ),
};
