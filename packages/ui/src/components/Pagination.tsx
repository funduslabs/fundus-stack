import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ComponentProps, JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";
import { buttonVariants } from "./Button.tsx";

export interface PaginationProps extends Omit<ComponentProps<"nav">, "onChange"> {
  /** Current page, starting at 1. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Pages shown on each side of the current page. */
  siblingCount?: number;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function pageItems(page: number, pageCount: number, siblings: number): PageItem[] {
  const total = siblings * 2 + 5;
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(page - siblings, pageCount - siblings * 2 - 2));
  const end = Math.min(pageCount - 1, Math.max(page + siblings, siblings * 2 + 3));
  const middle = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  return [
    1,
    ...(start > 2 ? (["ellipsis-start"] as const) : []),
    ...middle,
    ...(end < pageCount - 1 ? (["ellipsis-end"] as const) : []),
    pageCount,
  ];
}

/** Page navigation for long lists. Controlled: the product loads the data. */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblingCount = 1,
  className,
  ...props
}: PaginationProps): JSX.Element {
  const t = useUiTranslation();
  const ghost = buttonVariants({ variant: "ghost", size: "sm" });
  return (
    <nav
      data-slot="pagination"
      aria-label={t("pagination.navigation")}
      className={cn("flex items-center", className)}
      {...props}
    >
      <ul className="flex items-center gap-0.5">
        <li>
          <button
            type="button"
            className={cn(ghost, "w-8 px-0")}
            aria-label={t("pagination.previous")}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft />
          </button>
        </li>
        {pageItems(page, pageCount, siblingCount).map((item) =>
          typeof item === "number" ? (
            <li key={item}>
              <button
                type="button"
                aria-label={t("pagination.page", { page: item })}
                aria-current={item === page ? "page" : undefined}
                onClick={() => onPageChange(item)}
                className={cn(
                  buttonVariants({ variant: item === page ? "secondary" : "ghost", size: "sm" }),
                  "min-w-8 px-2 tabular-nums",
                )}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="flex w-8 justify-center text-sm text-fg-subtle">
              {t("pagination.gap")}
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className={cn(ghost, "w-8 px-0")}
            aria-label={t("pagination.next")}
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight />
          </button>
        </li>
      </ul>
    </nav>
  );
}
