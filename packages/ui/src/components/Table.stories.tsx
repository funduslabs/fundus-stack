import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge.tsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableCellText,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table.tsx";

const meta = {
  title: "Data display/Table",
  component: Table,
  decorators: [(Story) => <div className="w-[40rem]">{Story()}</div>],
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

const usage = [
  { tool: "search_code", server: "github-production", calls: 8_412, blocked: 0 },
  { tool: "create_pull_request", server: "github-production", calls: 1_204, blocked: 87 },
  { tool: "query", server: "warehouse", calls: 6_380, blocked: 112 },
  { tool: "send_message", server: "teams", calls: 2_406, blocked: 15 },
];

export const Default: Story = {
  render: () => (
    <Table>
      <TableCaption>Tool usage in the last 24 hours</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Tool</TableHead>
          <TableHead>Server</TableHead>
          <TableHead className="text-end">Calls</TableHead>
          <TableHead className="text-end">Blocked</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {usage.map((row) => (
          <TableRow key={row.tool}>
            <TableCell className="font-mono text-sm">{row.tool}</TableCell>
            <TableCell className="text-fg-muted">{row.server}</TableCell>
            <TableCell className="text-end tabular-nums">{row.calls.toLocaleString("en")}</TableCell>
            <TableCell className="text-end">
              {row.blocked > 0 ? (
                <Badge tone="danger">{row.blocked}</Badge>
              ) : (
                <span className="text-fg-muted">–</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-end tabular-nums">18,402</TableCell>
          <TableCell className="text-end tabular-nums">214</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

/** `TableCellText`: a name with a quieter line below, as in a directory. */
export const WithCellText: Story = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>
            <TableCellText title="Ada Lovelace" description="ada.lovelace@acme.example" />
          </TableCell>
          <TableCell>Owner</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>
            <TableCellText title="Alan Turing" />
          </TableCell>
          <TableCell>Member</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
