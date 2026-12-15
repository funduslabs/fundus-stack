import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { Pagination } from "./Pagination.tsx";

const meta: Meta<typeof Pagination> = {
  title: "Navigation/Pagination",
  component: Pagination,
  args: { page: 1, pageCount: 12, onPageChange: fn() },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: function DefaultStory(args) {
    const [page, setPage] = useState(5);

    function handlePageChange(nextPage: number): void {
      setPage(nextPage);
    }

    return <Pagination {...args} page={page} onPageChange={handlePageChange} />;
  },
};

export const FewPages: IStory = {
  render: function FewPagesStory() {
    const [page, setPage] = useState(1);

    function handlePageChange(nextPage: number): void {
      setPage(nextPage);
    }

    return <Pagination page={page} pageCount={4} onPageChange={handlePageChange} />;
  },
};

export const WithSummary: IStory = {
  render: function WithSummaryStory() {
    const [page, setPage] = useState(1);

    function handlePageChange(nextPage: number): void {
      setPage(nextPage);
    }

    const pageSize = 25;
    const total = 1_284;
    return (
      <div className="flex w-[36rem] items-center justify-between text-sm text-fg-muted">
        <span>
          {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total.toLocaleString("en")}
        </span>
        <Pagination page={page} pageCount={Math.ceil(total / pageSize)} onPageChange={handlePageChange} />
      </div>
    );
  },
};

/** Distant pages collapse into ellipses around the current one. */
export const ManyPages: IStory = { args: { page: 10, pageCount: 20 } };

/** On the first page, there is no previous one. */
export const FirstPage: IStory = { args: { page: 1, pageCount: 3 } };
