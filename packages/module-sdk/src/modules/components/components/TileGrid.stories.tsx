import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./Checkbox.tsx";
import { Field, Fieldset } from "./Field.tsx";
import { Tile } from "./Tile.tsx";
import { TileGrid } from "./TileGrid.tsx";

const meta: Meta<typeof TileGrid> = {
  title: "Forms/TileGrid",
  component: TileGrid,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Two columns, one on phones; the tiles of a row are equally high. */
export const Default: IStory = {
  render: () => (
    <Fieldset legend="Roles">
      <TileGrid>
        <Tile>
          <Field label="Auditor" description="Reads who may do what, for audits." orientation="horizontal">
            <Checkbox defaultChecked />
          </Field>
        </Tile>
        <Tile>
          <Field label="Helpdesk" orientation="horizontal">
            <Checkbox />
          </Field>
        </Tile>
        <Tile>
          <Field label="Contractor" orientation="horizontal">
            <Checkbox />
          </Field>
        </Tile>
      </TileGrid>
    </Fieldset>
  ),
};
