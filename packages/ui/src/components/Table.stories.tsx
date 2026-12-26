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

const meta: Meta<typeof Table> = {
  title: "Data display/Table",
  component: Table,
  decorators: [(Story) => <div className="w-[40rem]">{Story()}</div>],
};

export default meta;
type IStory = StoryObj<typeof meta>;

const USAGE = [
  { tool: "search_code", server: "github-production", calls: 8_412, blocked: 0 },
  { tool: "create_pull_request", server: "github-production", calls: 1_204, blocked: 87 },
  { tool: "query", server: "warehouse", calls: 6_380, blocked: 112 },
  { tool: "send_message", server: "teams", calls: 2_406, blocked: 15 },
] as const;

export const Default: IStory = {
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
        {USAGE.map((row) => (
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
export const WithCellText: IStory = {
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

/** Cells with one, two and three lines: each keeps space to the lines of its row. */
export const WithSeveralLines: IStory = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Virtual server</TableHead>
          <TableHead>Tools</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {["One line", "First line\nSecond line", "First line\nSecond line\nThird line"].map((text) => (
          <TableRow key={text}>
            <TableCell className="whitespace-pre-line">{text}</TableCell>
            <TableCell>search_code</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};
