import type { Column } from "@tanstack/react-table";
import { CalendarIcon, XCircle } from "lucide-react";
import * as React from "react";
import type { DateRange } from "react-day-picker";

import { Button } from "./ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "../lib/format";
import { useIsMobile } from "../hooks/use-mobile";
import { cn } from "../lib/utils";
import {
  differenceInCalendarDays,
  endOfDay,
  endOfMonth,
  endOfYear,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from "date-fns";

type DateSelection = Date[] | DateRange;

function getIsDateRange(value: DateSelection): value is DateRange {
  return value && typeof value === "object" && !Array.isArray(value);
}

function parseAsDate(timestamp: number | string | undefined): Date | undefined {
  if (!timestamp) return undefined;
  const numericTimestamp =
    typeof timestamp === "string" ? Number(timestamp) : timestamp;
  const date = new Date(numericTimestamp);
  return !Number.isNaN(date.getTime()) ? date : undefined;
}

function parseColumnFilterValue(value: unknown) {
  if (value === null || value === undefined) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item) => {
      if (typeof item === "number" || typeof item === "string") {
        return item;
      }
      return undefined;
    });
  }

  if (typeof value === "string" || typeof value === "number") {
    return [value];
  }

  return [];
}

interface DataTableDateFilterProps<TData> {
  column: Column<TData, unknown>;
  title?: string;
  multiple?: boolean;
  disabled?: boolean;
}

export function DataTableDateFilter<TData>({
  column,
  title,
  multiple,
  disabled,
}: DataTableDateFilterProps<TData>) {
  const [open, setOpen] = React.useState(false);
  const columnFilterValue = column.getFilterValue();

  const selectedDates = React.useMemo<DateSelection>(() => {
    if (!columnFilterValue) {
      return multiple ? { from: undefined, to: undefined } : [];
    }

    if (multiple) {
      const timestamps = parseColumnFilterValue(columnFilterValue);
      return {
        from: parseAsDate(timestamps[0]),
        to: parseAsDate(timestamps[1]),
      };
    }

    const timestamps = parseColumnFilterValue(columnFilterValue);
    const date = parseAsDate(timestamps[0]);
    return date ? [date] : [];
  }, [columnFilterValue, multiple]);

  const onSelect = React.useCallback(
    (date: Date | DateRange | undefined) => {
      if (!date) {
        column.setFilterValue(undefined);
        return;
      }

      if (multiple && !("getTime" in date)) {
        const from = date.from?.getTime();
        let to = date.to?.getTime();
        if (date.to) {
          const endOfDay = new Date(date.to);
          endOfDay.setHours(23, 59, 59, 999);
          to = endOfDay.getTime();
        }
        column.setFilterValue(from || to ? [from, to] : undefined);
      } else if (!multiple && "getTime" in date) {
        column.setFilterValue(date.getTime());
      }
    },
    [column, multiple],
  );

  const onReset = React.useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      column.setFilterValue(undefined);
    },
    [column],
  );

  const hasValue = React.useMemo(() => {
    if (multiple) {
      if (!getIsDateRange(selectedDates)) return false;
      return selectedDates.from || selectedDates.to;
    }
    if (!Array.isArray(selectedDates)) return false;
    return selectedDates.length > 0;
  }, [multiple, selectedDates]);

  const formatDateRange = React.useCallback((range: DateRange) => {
    if (!range.from && !range.to) return "";
    if (range.from && range.to) {
      return `${formatDate(range.from)} - ${formatDate(range.to)}`;
    }
    return formatDate(range.from ?? range.to ?? new Date());
  }, []);

  const label = React.useMemo(() => {
    if (multiple) {
      if (!getIsDateRange(selectedDates)) return null;

      const hasSelectedDates = selectedDates.from || selectedDates.to;
      const dateText = hasSelectedDates
        ? formatDateRange(selectedDates)
        : "Select date range";

      return (
        <span className="flex items-center gap-2">
          <span>{title}</span>
          {hasSelectedDates && (
            <>
              <Separator
                orientation="vertical"
                className="mx-0.5 data-[orientation=vertical]:h-4"
              />
              <span>{dateText}</span>
            </>
          )}
        </span>
      );
    }

    if (getIsDateRange(selectedDates)) return null;

    const hasSelectedDate = selectedDates.length > 0;
    const dateText = hasSelectedDate
      ? formatDate(selectedDates[0])
      : "Select date";

    return (
      <span className="flex items-center gap-2">
        <span>{title}</span>
        {hasSelectedDate && (
          <>
            <Separator
              orientation="vertical"
              className="mx-0.5 data-[orientation=vertical]:h-4"
            />
            <span>{dateText}</span>
          </>
        )}
      </span>
    );
  }, [selectedDates, multiple, formatDateRange, title]);

  const triggerContent = (
    <>
      {hasValue ? (
        <div
          role="button"
          aria-label={`Clear ${title} filter`}
          tabIndex={0}
          onClick={disabled ? undefined : onReset}
          className="cursor-pointer rounded-sm opacity-70 transition-opacity hover:bg-accent/70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <XCircle />
        </div>
      ) : (
        <CalendarIcon />
      )}
      {label}
    </>
  );

  if (disabled) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="border-dashed"
        disabled
        aria-disabled="true"
      >
        {triggerContent}
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed">
          {triggerContent}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        {multiple ? (
          <DateRangePicker
            selected={
              getIsDateRange(selectedDates)
                ? selectedDates
                : { from: undefined, to: undefined }
            }
            onSelect={onSelect}
            onPreset={(range) => {
              onSelect(range);
              setOpen(false);
            }}
            onClear={() => column.setFilterValue(undefined)}
          />
        ) : (
          <Calendar
            mode="single"
            captionLayout="dropdown"
            startMonth={CALENDAR_START}
            endMonth={CALENDAR_END}
            selected={
              !getIsDateRange(selectedDates) ? selectedDates[0] : undefined
            }
            defaultMonth={
              !getIsDateRange(selectedDates) ? selectedDates[0] : undefined
            }
            onSelect={(date) => {
              onSelect(date);
              if (date) setOpen(false);
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}

const CALENDAR_START = new Date(2000, 0);
const CALENDAR_END = new Date(new Date().getFullYear(), 11);

type DatePreset = { label: string; range: () => DateRange };

const DATE_PRESETS: DatePreset[] = [
  { label: "Today", range: () => ({ from: startOfDay(new Date()), to: endOfDay(new Date()) }) },
  {
    label: "Yesterday",
    range: () => ({ from: startOfDay(subDays(new Date(), 1)), to: endOfDay(subDays(new Date(), 1)) }),
  },
  { label: "Last 7 days", range: () => ({ from: startOfDay(subDays(new Date(), 6)), to: endOfDay(new Date()) }) },
  { label: "Last 30 days", range: () => ({ from: startOfDay(subDays(new Date(), 29)), to: endOfDay(new Date()) }) },
  { label: "This month", range: () => ({ from: startOfMonth(new Date()), to: endOfDay(new Date()) }) },
  {
    label: "Last month",
    range: () => ({ from: startOfMonth(subMonths(new Date(), 1)), to: endOfMonth(subMonths(new Date(), 1)) }),
  },
  { label: "Last 2 months", range: () => ({ from: startOfDay(subMonths(new Date(), 2)), to: endOfDay(new Date()) }) },
  { label: "Last 3 months", range: () => ({ from: startOfDay(subMonths(new Date(), 3)), to: endOfDay(new Date()) }) },
  { label: "Last 6 months", range: () => ({ from: startOfDay(subMonths(new Date(), 6)), to: endOfDay(new Date()) }) },
  { label: "This year", range: () => ({ from: startOfYear(new Date()), to: endOfDay(new Date()) }) },
  {
    label: "Last year",
    range: () => ({ from: startOfYear(subYears(new Date(), 1)), to: endOfYear(subYears(new Date(), 1)) }),
  },
];

function isSameRange(a: DateRange, b: DateRange) {
  return Boolean(a.from && a.to && b.from && b.to && isSameDay(a.from, b.from) && isSameDay(a.to, b.to));
}

interface DateRangePickerProps {
  selected: DateRange;
  onSelect: (range: DateRange | undefined) => void;
  onPreset: (range: DateRange) => void;
  onClear: () => void;
}

function DateRangePicker({ selected, onSelect, onPreset, onClear }: DateRangePickerProps) {
  const isMobile = useIsMobile();
  const months = isMobile ? 1 : 2;
  const [month, setMonth] = React.useState<Date>(() =>
    selected.to && !selected.from ? selected.to : subMonths(selected.to ?? new Date(), months - 1),
  );

  const summary =
    selected.from && selected.to
      ? `${formatDate(selected.from)} – ${formatDate(selected.to)} · ${differenceInCalendarDays(selected.to, selected.from) + 1} days`
      : selected.from
        ? `${formatDate(selected.from)} – pick an end date`
        : "Pick a start date";

  return (
    <div className="flex flex-col sm:flex-row">
      <div className="flex gap-1 overflow-x-auto border-b p-2 sm:w-36 sm:flex-col sm:overflow-visible sm:border-r sm:border-b-0">
        {DATE_PRESETS.map((preset) => {
          const range = preset.range();
          const active = isSameRange(selected, range);
          return (
            <Button
              key={preset.label}
              type="button"
              variant={active ? "secondary" : "ghost"}
              size="sm"
              className={cn("h-7 shrink-0 justify-start px-2 text-xs font-normal", active && "font-medium")}
              onClick={() => {
                setMonth(subMonths(range.to ?? new Date(), months - 1));
                onPreset(range);
              }}
            >
              {preset.label}
            </Button>
          );
        })}
      </div>
      <div className="flex flex-col">
        <Calendar
          mode="range"
          captionLayout="dropdown"
          numberOfMonths={months}
          month={month}
          onMonthChange={setMonth}
          startMonth={CALENDAR_START}
          endMonth={CALENDAR_END}
          selected={selected}
          onSelect={onSelect}
        />
        <div className="flex items-center justify-between gap-3 border-t px-3 py-2">
          <span className="text-xs text-muted-foreground">{summary}</span>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setMonth(subMonths(new Date(), months - 1))}
            >
              Today
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              disabled={!selected.from && !selected.to}
              onClick={onClear}
            >
              Clear
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
