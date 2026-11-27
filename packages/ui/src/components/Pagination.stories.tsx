import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Pagination } from "./Pagination.tsx";

const meta = {
  title: "Navigation/Pagination",
  component: Pagination,
  args: { page: 1, pageCount: 12, onPageChange: () => {} },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory(args) {
    const [page, setPage] = useState(5);
    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
};

export const FewPages: Story = {
  render: function FewPagesStory() {
    const [page, setPage] = useState(1);
    return <Pagination page={page} pageCount={4} onPageChange={setPage} />;
  },
};

export const WithSummary: Story = {
  render: function WithSummaryStory() {
    const [page, setPage] = useState(1);
    const pageSize = 25;
    const total = 1_284;
    return (
      <div className="flex w-[36rem] items-center justify-between text-sm text-fg-muted">
        <span>
          {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total.toLocaleString("en")}
        </span>
        <Pagination page={page} pageCount={Math.ceil(total / pageSize)} onPageChange={setPage} />
      </div>
    );
  },
};
