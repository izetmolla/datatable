import type { Table } from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
} from "lucide-react";
import * as React from "react";

import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "../lib/utils";

type PendingDirection = "first" | "prev" | "next" | "last";

/**
 * Pagination layout presets.
 * - `default` — selected count + rows/page + page info + first/prev/next/last
 * - `compact` — rows/page + page info + first/prev/next/last (no selected count)
 * - `minimal` — page info + prev/next only
 * - `simple` — prev/next only
 */
export type DataTablePaginationVariant =
  | "default"
  | "compact"
  | "minimal"
  | "simple";

export interface DataTablePaginationOptions {
  /** Layout preset. Default: `"default"`. */
  variant?: DataTablePaginationVariant;
  /** "X of Y row(s) selected." */
  showSelectedCount?: boolean;
  /** "Rows per page" select. */
  showPerPage?: boolean;
  /** "(N rows)" total beside the page-size control. */
  showTotalRows?: boolean;
  /** "Page X of Y". */
  showPageInfo?: boolean;
  /** Prev/next (and optionally first/last) buttons. */
  showPageButtons?: boolean;
  /** First/last page buttons (only when `showPageButtons` is on). */
  showFirstLastButtons?: boolean;
  /** Options for the rows-per-page select. */
  perPageOptions?: number[];
}

const DEFAULT_PER_PAGE_OPTIONS = [
  10, 20, 30, 40, 50, 100, 200, 500, 1000, 1500, 2000, 5000, 10000, 100000,
  500000,
];

const VARIANT_DEFAULTS: Record<
  DataTablePaginationVariant,
  Required<
    Pick<
      DataTablePaginationOptions,
      | "showSelectedCount"
      | "showPerPage"
      | "showPageInfo"
      | "showPageButtons"
      | "showFirstLastButtons"
    >
  >
> = {
  default: {
    showSelectedCount: true,
    showPerPage: true,
    showPageInfo: true,
    showPageButtons: true,
    showFirstLastButtons: true,
  },
  compact: {
    showSelectedCount: false,
    showPerPage: true,
    showPageInfo: true,
    showPageButtons: true,
    showFirstLastButtons: true,
  },
  minimal: {
    showSelectedCount: false,
    showPerPage: false,
    showPageInfo: true,
    showPageButtons: true,
    showFirstLastButtons: false,
  },
  simple: {
    showSelectedCount: false,
    showPerPage: false,
    showPageInfo: false,
    showPageButtons: true,
    showFirstLastButtons: false,
  },
};

export function resolvePaginationOptions(
  options?: DataTablePaginationOptions,
): Required<
  Pick<
    DataTablePaginationOptions,
    | "showSelectedCount"
    | "showPerPage"
    | "showTotalRows"
    | "showPageInfo"
    | "showPageButtons"
    | "showFirstLastButtons"
  >
> & { perPageOptions: number[] } {
  const variant = options?.variant ?? "default";
  const preset = VARIANT_DEFAULTS[variant];

  return {
    showSelectedCount: options?.showSelectedCount ?? preset.showSelectedCount,
    showPerPage: options?.showPerPage ?? preset.showPerPage,
    showTotalRows: options?.showTotalRows ?? false,
    showPageInfo: options?.showPageInfo ?? preset.showPageInfo,
    showPageButtons: options?.showPageButtons ?? preset.showPageButtons,
    showFirstLastButtons:
      options?.showFirstLastButtons ?? preset.showFirstLastButtons,
    perPageOptions: options?.perPageOptions ?? DEFAULT_PER_PAGE_OPTIONS,
  };
}

interface DataTablePaginationProps<TData> extends React.ComponentProps<"div"> {
  table: Table<TData>;
  /** Options for rows per page (perPage). Prefer `options.perPageOptions`. */
  perPageOptions?: number[];
  /** When true (e.g. server fetch in progress), pagination buttons are disabled and show loading on the clicked one */
  isFetching?: boolean;
  /** When true, skip client filtered row models (server already filters data). */
  serverSide?: boolean;
  /** When true, show total row count to the left of the rows-per-page selector */
  showTotalRows?: boolean;
  /** Total rows (server total or client filtered count). Required when showTotalRows is true. */
  totalRows?: number;
  /** Visibility / layout config. Merged with `variant` defaults. */
  options?: DataTablePaginationOptions;
}

export function DataTablePagination<TData>({
  table,
  perPageOptions: perPageOptionsProp,
  isFetching = false,
  serverSide = false,
  showTotalRows: showTotalRowsProp,
  totalRows,
  options,
  className,
  ...props
}: DataTablePaginationProps<TData>) {
  const resolved = resolvePaginationOptions({
    ...options,
    ...(showTotalRowsProp != null
      ? { showTotalRows: showTotalRowsProp }
      : null),
    ...(perPageOptionsProp != null
      ? { perPageOptions: perPageOptionsProp }
      : null),
  });

  const {
    showSelectedCount,
    showPerPage,
    showTotalRows,
    showPageInfo,
    showPageButtons,
    showFirstLastButtons,
    perPageOptions,
  } = resolved;

  const [pendingDirection, setPendingDirection] =
    React.useState<PendingDirection | null>(null);

  React.useEffect(() => {
    if (!isFetching) setPendingDirection(null);
  }, [isFetching]);

  const pagination = table.getState().pagination;
  const page = pagination.pageIndex + 1;
  const perPage = pagination.pageSize;

  const canPrev = table.getCanPreviousPage();
  const canNext = table.getCanNextPage();
  const pageCount = table.getPageCount();
  const isDisabled = isFetching;

  const goFirst = React.useCallback(() => {
    if (!canPrev || isDisabled) return;
    setPendingDirection("first");
    table.setPageIndex(0);
  }, [table, canPrev, isDisabled]);

  const goPrev = React.useCallback(() => {
    if (!canPrev || isDisabled) return;
    setPendingDirection("prev");
    table.previousPage();
  }, [table, canPrev, isDisabled]);

  const goNext = React.useCallback(() => {
    if (!canNext || isDisabled) return;
    setPendingDirection("next");
    table.nextPage();
  }, [table, canNext, isDisabled]);

  const goLast = React.useCallback(() => {
    if (!canNext || isDisabled) return;
    setPendingDirection("last");
    table.setPageIndex(pageCount - 1);
  }, [table, canNext, isDisabled, pageCount]);

  const icon = (direction: PendingDirection) =>
    isFetching && pendingDirection === direction ? (
      <Loader2 className="size-4 animate-spin" />
    ) : null;

  const selectedCount = table.getSelectedRowModel().rows.length;
  const visibleCount = serverSide
    ? table.getRowModel().rows.length
    : table.getFilteredRowModel().rows.length;

  const showRightCluster =
    showPerPage || showTotalRows || showPageInfo || showPageButtons;

  if (!showSelectedCount && !showRightCluster) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col-reverse items-center justify-between gap-4 overflow-auto p-1 sm:flex-row sm:gap-8",
        className,
      )}
      {...props}
    >
      {showSelectedCount ? (
        <div className="flex-1 whitespace-nowrap text-muted-foreground text-sm">
          {selectedCount} of {visibleCount} row(s) selected.
        </div>
      ) : (
        <div className="flex-1" />
      )}
      {showRightCluster ? (
        <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:gap-6 lg:gap-8">
          {showPerPage || showTotalRows ? (
            <div className="flex items-center space-x-2">
              {showTotalRows ? (
                <p className="whitespace-nowrap font-medium text-sm text-muted-foreground bold">
                  ({totalRows != null ? totalRows.toLocaleString() : "—"} rows)
                </p>
              ) : null}
              {showPerPage ? (
                <div className="flex items-center space-x-2">
                  <p className="whitespace-nowrap font-medium text-sm">
                    Rows per page
                  </p>
                  <Select
                    value={`${perPage}`}
                    disabled={isDisabled}
                    onValueChange={(value) => {
                      table.setPageSize(Number(value));
                    }}
                  >
                    <SelectTrigger className="h-8 w-[4.5rem] [&[data-size]]:h-8">
                      <SelectValue placeholder={perPage} />
                    </SelectTrigger>
                    <SelectContent side="top">
                      {perPageOptions.map((size) => (
                        <SelectItem key={size} value={`${size}`}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
            </div>
          ) : null}
          {showPageInfo ? (
            <div className="flex items-center justify-center font-medium text-sm">
              Page {page} of {table.getPageCount()}
            </div>
          ) : null}
          {showPageButtons ? (
            <div className="flex items-center space-x-2">
              {showFirstLastButtons ? (
                <Button
                  aria-label="Go to first page"
                  variant="outline"
                  size="icon"
                  className="hidden size-8 lg:flex"
                  onClick={goFirst}
                  disabled={!canPrev || isDisabled}
                >
                  {icon("first") ?? <ChevronsLeft />}
                </Button>
              ) : null}
              <Button
                aria-label="Go to previous page"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={goPrev}
                disabled={!canPrev || isDisabled}
              >
                {icon("prev") ?? <ChevronLeft />}
              </Button>
              <Button
                aria-label="Go to next page"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={goNext}
                disabled={!canNext || isDisabled}
              >
                {icon("next") ?? <ChevronRight />}
              </Button>
              {showFirstLastButtons ? (
                <Button
                  aria-label="Go to last page"
                  variant="outline"
                  size="icon"
                  className="hidden size-8 lg:flex"
                  onClick={goLast}
                  disabled={!canNext || isDisabled}
                >
                  {icon("last") ?? <ChevronsRight />}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
