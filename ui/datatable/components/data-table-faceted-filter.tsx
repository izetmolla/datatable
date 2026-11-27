"use client"

import type { Option } from "../types/data-table"
import type { Column } from "@tanstack/react-table"
import { Check, Loader2, PlusCircle, XCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "./ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "./ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import * as React from "react"
import {
  isAsyncFilterOptionsEnabled,
  useAsyncFilterOptions,
} from "../hooks/use-async-filter-options"

interface DataTableFacetedFilterProps<TData, TValue> {
  column?: Column<TData, TValue>
  title?: string
  options: Option[]
  multiple?: boolean
  disabled?: boolean
}

export function DataTableFacetedFilter<TData, TValue>({
  column,
  title,
  options: staticOptions,
  multiple,
  disabled,
}: DataTableFacetedFilterProps<TData, TValue>) {
  const [open, setOpen] = React.useState(false)
  const asyncConfig = column?.columnDef.meta?.asyncOptions
  const asyncEnabled = isAsyncFilterOptionsEnabled(asyncConfig)
  const asyncState = useAsyncFilterOptions(asyncConfig, open && asyncEnabled)

  const columnFilterValue = column?.getFilterValue()
  const selectedValues = React.useMemo(
    () => new Set(Array.isArray(columnFilterValue) ? columnFilterValue : []),
    [columnFilterValue],
  )

  const labelByValue = React.useMemo(() => {
    const map = new Map<string, string>()
    for (const option of staticOptions) map.set(option.value, option.label)
    for (const option of asyncState.options) map.set(option.value, option.label)
    return map
  }, [asyncState.options, staticOptions])

  const visibleOptions = asyncEnabled ? asyncState.options : staticOptions

  const onItemSelect = React.useCallback(
    (option: Option, isSelected: boolean) => {
      if (!column) return

      if (multiple) {
        const newSelectedValues = new Set(selectedValues)
        if (isSelected) {
          newSelectedValues.delete(option.value)
        } else {
          newSelectedValues.add(option.value)
        }
        const filterValues = Array.from(newSelectedValues)
        column.setFilterValue(filterValues.length ? filterValues : undefined)
      } else {
        column.setFilterValue(isSelected ? undefined : [option.value])
        setOpen(false)
      }
    },
    [column, multiple, selectedValues],
  )

  const onReset = React.useCallback(
    (event?: React.MouseEvent) => {
      event?.stopPropagation()
      column?.setFilterValue(undefined)
    },
    [column],
  )

  const selectedLabels = React.useMemo(() => {
    return Array.from(selectedValues).map((value) => ({
      value: String(value),
      label: labelByValue.get(String(value)) ?? String(value),
    }))
  }, [labelByValue, selectedValues])

  const triggerContent = (
    <>
      {selectedValues?.size > 0 ? (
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
        <PlusCircle />
      )}
      {title}
      {selectedValues?.size > 0 && (
        <>
          <Separator
            orientation="vertical"
            className="mx-0.5 data-[orientation=vertical]:h-4"
          />
          <Badge
            variant="secondary"
            className="rounded-sm px-1 font-normal lg:hidden"
          >
            {selectedValues.size}
          </Badge>
          <div className="hidden items-center gap-1 lg:flex">
            {selectedValues.size > 2 ? (
              <Badge
                variant="secondary"
                className="rounded-sm px-1 font-normal"
              >
                {selectedValues.size} selected
              </Badge>
            ) : (
              selectedLabels.map((option) => (
                <Badge
                  variant="secondary"
                  key={option.value}
                  className="rounded-sm px-1 font-normal"
                >
                  {option.label}
                </Badge>
              ))
            )}
          </div>
        </>
      )}
    </>
  )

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
    )
  }

  const showInitialLoader =
    asyncEnabled && asyncState.isLoading && visibleOptions.length === 0
  const showTopLoader =
    asyncEnabled && asyncState.isLoading && visibleOptions.length > 0
  const emptyHint = asyncEnabled
    ? asyncState.error
      ? asyncState.error
      : !asyncState.canFetch && asyncState.minChars > 0
        ? `Type at least ${asyncState.minChars} character${asyncState.minChars === 1 ? "" : "s"}…`
        : !asyncState.hasFetched && !asyncState.isLoading
          ? "Type to search…"
          : "No results found."
    : "No results found."

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed">
          {triggerContent}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full min-w-[12.5rem] p-0" align="start">
        <Command shouldFilter={!asyncEnabled}>
          {asyncEnabled ? (
            <CommandInput
              placeholder={title}
              value={asyncState.search}
              onValueChange={asyncState.onSearchChange}
            />
          ) : (
            <CommandInput placeholder={title} />
          )}
          <CommandList className="max-h-[min(18.75rem,50dvh)]">
            {showTopLoader ? (
              <div className="flex items-center gap-2 px-2 py-1.5 text-muted-foreground text-xs">
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
                Searching…
              </div>
            ) : null}
            {showInitialLoader ? (
              <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground text-sm">
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Loading…
              </div>
            ) : (
              <CommandEmpty>{emptyHint}</CommandEmpty>
            )}
            {!showInitialLoader ? (
              <CommandGroup>
                {visibleOptions.map((option) => {
                  const isSelected = selectedValues.has(option.value)

                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      onSelect={() => onItemSelect(option, isSelected)}
                      className="flex items-center gap-2"
                    >
                      {option.icon && (
                        <option.icon className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="min-w-0 flex-1 truncate">
                        {option.label}
                      </span>
                      {option.count != null && (
                        <span className="shrink-0 font-mono text-muted-foreground text-xs">
                          {option.count}
                        </span>
                      )}
                      {isSelected && (
                        <Check
                          className="ml-auto size-4 shrink-0 text-primary"
                          aria-hidden
                        />
                      )}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ) : null}
            {asyncEnabled && asyncState.hasMore ? (
              <CommandGroup>
                <CommandItem
                  value="__load_more__"
                  disabled={asyncState.isLoadingMore}
                  onSelect={() => asyncState.loadMore()}
                  className="justify-center text-center"
                >
                  {asyncState.isLoadingMore ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      Loading more…
                    </span>
                  ) : (
                    "Load more"
                  )}
                </CommandItem>
              </CommandGroup>
            ) : null}
            {selectedValues.size > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => onReset()}
                    className="justify-center text-center"
                  >
                    Clear filters
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
