import { ChevronLeft, ChevronRight } from "lucide-react";
import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IPageItem } from "../interfaces/IPageItem.ts";
import type { IPaginationItemProps } from "../interfaces/IPaginationItemProps.ts";
import type { IPaginationStepProps } from "../interfaces/IPaginationStepProps.ts";
import type { IPaginationButtonProps } from "../interfaces/IPaginationButtonProps.ts";
import type { IPaginationProps } from "../interfaces/IPaginationProps.ts";
import { buttonVariants } from "../services/buttonVariants.ts";
import { cn } from "../services/cn.ts";

function pageItems(page: number, pageCount: number, siblings: number): IPageItem[] {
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

/** A button of `Pagination` that goes to one page. */
function PaginationButton({
  page,
  label,
  isCurrent,
  disabled,
  className,
  onPageChange,
  children,
}: IPaginationButtonProps): JSX.Element {
  function handleClick(): void {
    onPageChange(page);
  }
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={isCurrent ? "page" : undefined}
      disabled={disabled}
      onClick={handleClick}
      className={className}
    >
      {children}
    </button>
  );
}

/** One entry in the list of `Pagination`: a page, or a gap. */
function PaginationItem({ item, page, onPageChange }: IPaginationItemProps): JSX.Element {
  const t = useUiTranslation();
  if (typeof item !== "number") {
    return (
      <li aria-hidden="true" className="flex w-8 justify-center text-sm text-fg-subtle">
        {t.fixed("pagination.gap")}
      </li>
    );
  }
  return (
    <li>
      <PaginationButton
        page={item}
        label={t("pagination.page", { page: item })}
        isCurrent={item === page}
        className={cn(
          buttonVariants({ variant: item === page ? "secondary" : "ghost", size: "sm" }),
          "min-w-8 px-2 tabular-nums",
        )}
        onPageChange={onPageChange}
      >
        {item}
      </PaginationButton>
    </li>
  );
}

/** The previous or next button of `Pagination`. */
function PaginationStep({ direction, page, pageCount, onPageChange }: IPaginationStepProps): JSX.Element {
  const t = useUiTranslation();
  const isNext = direction === "next";
  return (
    <PaginationButton
      page={isNext ? page + 1 : page - 1}
      label={isNext ? t("pagination.next") : t("pagination.previous")}
      disabled={isNext ? page >= pageCount : page <= 1}
      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-8 px-0")}
      onPageChange={onPageChange}
    >
      {isNext ? <ChevronRight /> : <ChevronLeft />}
    </PaginationButton>
  );
}

/**
 * Page navigation for long lists. Controlled: the product loads the data.
 *
 * @param props See {@link IPaginationProps}.
 * @returns The navigation, with the previous and next buttons and the pages between.
 */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblingCount = 1,
  className,
  ...props
}: IPaginationProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <nav
      data-slot="pagination"
      aria-label={t("pagination.navigation")}
      className={cn("flex items-center", className)}
      {...props}
    >
      <ul className="flex items-center gap-0.5">
        <li>
          <PaginationStep
            direction="previous"
            page={page}
            pageCount={pageCount}
            onPageChange={onPageChange}
          />
        </li>
        {pageItems(page, pageCount, siblingCount).map((item) => (
          <PaginationItem key={item} item={item} page={page} onPageChange={onPageChange} />
        ))}
        <li>
          <PaginationStep direction="next" page={page} pageCount={pageCount} onPageChange={onPageChange} />
        </li>
      </ul>
    </nav>
  );
}
