import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./Checkbox.tsx";
import { Field, Fieldset } from "./Field.tsx";
import { RadioGroup, RadioGroupItem } from "./RadioGroup.tsx";
import { Tile } from "./Tile.tsx";
import { TileGrid } from "./TileGrid.tsx";

const meta: Meta<typeof Tile> = {
  title: "Forms/Tile",
  component: Tile,
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Several can be chosen; the last one is locked. */
export const WithCheckboxes: IStory = {
  render: () => (
    <Fieldset legend="Roles">
      <TileGrid>
        <Tile>
          <Field label="Auditor" description="Reads who may do what, for audits." orientation="horizontal">
            <Checkbox defaultChecked />
          </Field>
        </Tile>
        <Tile>
          <Field label="Helpdesk" description="Manages users." orientation="horizontal">
            <Checkbox />
          </Field>
        </Tile>
        <Tile>
          <Field label="Contractor" orientation="horizontal">
            <Checkbox />
          </Field>
        </Tile>
        <Tile>
          <Field label="Admin" description="Held already." orientation="horizontal" disabled>
            <Checkbox checked />
          </Field>
        </Tile>
      </TileGrid>
    </Fieldset>
  ),
};

/** One can be chosen. */
export const WithRadioItems: IStory = {
  render: () => (
    <RadioGroup defaultValue="block" aria-label="When no policy matches">
      <TileGrid>
        <Tile>
          <RadioGroupItem value="allow" label="Allow" description="Requests pass and are logged." />
        </Tile>
        <Tile>
          <RadioGroupItem value="block" label="Block" description="Safest default for production." />
        </Tile>
        <Tile>
          <RadioGroupItem
            value="ask"
            label="Ask for Approval"
            description="An owner approves each request."
          />
        </Tile>
        <Tile>
          <RadioGroupItem value="legacy" label="Inherit" description="Not on this plan." disabled />
        </Tile>
      </TileGrid>
    </RadioGroup>
  ),
};
