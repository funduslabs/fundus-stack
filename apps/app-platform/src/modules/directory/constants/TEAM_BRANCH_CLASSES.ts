/**
 * Look of what is below an open team in the tree, with the lines of the
 * sidebar's sub-items: one starts below the middle of the team's icon, and
 * a short line leads from it to the middle of each row. Each row draws the
 * line from above to its own middle, each item but the last one the line
 * past everything below it, so the line stops at the last row.
 */
export const TEAM_BRANCH_CLASSES = [
  "mt-1 flex flex-col gap-1 ps-9 [&>ul>li]:relative",
  "[&>ul>li]:before:pointer-events-none [&>ul>li]:before:absolute [&>ul>li]:before:-top-1 [&>ul>li]:before:bottom-0 [&>ul>li]:before:-left-[15px] [&>ul>li]:before:w-px [&>ul>li]:before:bg-border-strong [&>ul:last-child>li:last-child]:before:hidden",
  "[&>ul>li>div:first-child]:before:pointer-events-none [&>ul>li>div:first-child]:before:absolute [&>ul>li>div:first-child]:before:top-1/2 [&>ul>li>div:first-child]:before:-left-[16px] [&>ul>li>div:first-child]:before:h-px [&>ul>li>div:first-child]:before:w-[15px] [&>ul>li>div:first-child]:before:bg-border-strong",
  "[&>ul>li>div:first-child]:after:pointer-events-none [&>ul>li>div:first-child]:after:absolute [&>ul>li>div:first-child]:after:-top-[5px] [&>ul>li>div:first-child]:after:bottom-1/2 [&>ul>li>div:first-child]:after:-left-[16px] [&>ul>li>div:first-child]:after:w-px [&>ul>li>div:first-child]:after:bg-border-strong",
] as const;
