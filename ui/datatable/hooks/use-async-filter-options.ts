"use client"

import * as React from "react"
import type {
  AsyncFilterOptionsConfig,
  Option,
} from "../types/data-table"
import { DEBOUNCE_MS_DEFAULT } from "../lib/constants"
import { datatableFetch } from "../lib/http"
import { useDebouncedCallback } from "./use-debounced-callback"

export type {
  AsyncFilterOptionsConfig,
} from "../types/data-table"

export interface AsyncFilterOptionsQuery {
  search: string
  page: number
  perPage: number
}

export interface AsyncFilterOptionsResult {
  options: Option[]
  page?: number
  pageCount?: number
  total?: number
  hasMore?: boolean
}

export function isAsyncFilterOptionsEnabled(
  config: AsyncFilterOptionsConfig | null | undefined,
): boolean {
  if (!config) return false
  if (config.enabled === false) return false
  return Boolean(config.fetch || config.url)
}

function normalizeResult(raw: unknown): AsyncFilterOptionsResult {
  if (!raw || typeof raw !== "object") {
    return { options: [], page: 1, pageCount: 1, hasMore: false }
  }
  const body = raw as Record<string, unknown>
  const list = Array.isArray(body.data)
    ? body.data
    : Array.isArray(body.options)
      ? body.options
      : []
  const options: Option[] = list
    .map((item) => {
      if (!item || typeof item !== "object") return null
      const row = item as Record<string, unknown>
      const value = row.value ?? row.id
      const label = row.label ?? row.name ?? value
      if (value == null || label == null) return null
      return {
        value: String(value),
        label: String(label),
        count:
          typeof row.count === "number"
            ? row.count
            : row.count != null
              ? Number(row.count)
              : undefined,
      } satisfies Option
    })
    .filter((item): item is Option => item != null)

  const pagination =
    body.pagination && typeof body.pagination === "object"
      ? (body.pagination as Record<string, unknown>)
      : undefined
  const page = Number(pagination?.page ?? 1) || 1
  const pageCount =
    Number(pagination?.pageCount ?? pagination?.total_pages ?? 1) || 1
  const total =
    pagination?.total != null ? Number(pagination.total) : undefined
  const hasMore =
    typeof body.hasMore === "boolean" ? body.hasMore : page < pageCount

  return { options, page, pageCount, total, hasMore }
}

async function fetchFromUrl(
  url: string,
  query: AsyncFilterOptionsQuery,
  config: AsyncFilterOptionsConfig,
): Promise<AsyncFilterOptionsResult> {
  const searchParam = config.searchParam || "search"
  const pageParam = config.pageParam || "page"
  const perPageParam = config.perPageParam || "perPage"
  const raw = await datatableFetch({
    url,
    method: "get",
    params: {
      [searchParam]: query.search,
      [pageParam]: query.page,
      [perPageParam]: query.perPage,
    },
  })
  return normalizeResult(raw)
}

function mergeOptions(prev: Option[], next: Option[]): Option[] {
  const seen = new Set(prev.map((item) => item.value))
  const merged = [...prev]
  for (const item of next) {
    if (seen.has(item.value)) continue
    seen.add(item.value)
    merged.push(item)
  }
  return merged
}

export function useAsyncFilterOptions(
  config: AsyncFilterOptionsConfig | null | undefined,
  open: boolean,
) {
  const enabled = isAsyncFilterOptionsEnabled(config)
  const perPage = config?.perPage && config.perPage > 0 ? config.perPage : 20
  const debounceMs =
    config?.debounceMs && config.debounceMs > 0
      ? config.debounceMs
      : DEBOUNCE_MS_DEFAULT
  const minChars = config?.minChars ?? 0
  const fetchOnOpen = config?.fetchOnOpen ?? false

  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [options, setOptions] = React.useState<Option[]>([])
  const [hasMore, setHasMore] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [isLoadingMore, setIsLoadingMore] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [hasFetched, setHasFetched] = React.useState(false)
  const requestIdRef = React.useRef(0)

  const applyDebouncedSearch = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value)
    setPage(1)
  }, debounceMs)

  const onSearchChange = React.useCallback(
    (value: string) => {
      setSearch(value)
      applyDebouncedSearch(value)
    },
    [applyDebouncedSearch],
  )

  React.useEffect(() => {
    if (!open) {
      setSearch("")
      setDebouncedSearch("")
      setPage(1)
      setOptions([])
      setHasMore(false)
      setIsLoading(false)
      setIsLoadingMore(false)
      setError(null)
      setHasFetched(false)
      requestIdRef.current += 1
    }
  }, [open])

  const canFetch = React.useCallback(
    (term: string) => {
      const trimmed = term.trim()
      if (trimmed.length < minChars) return false
      if (trimmed.length === 0) return fetchOnOpen
      return true
    },
    [fetchOnOpen, minChars],
  )

  const runFetch = React.useCallback(
    async (query: AsyncFilterOptionsQuery, append: boolean) => {
      if (!enabled || !config) return
      if (!canFetch(query.search)) {
        if (!append) {
          setOptions([])
          setHasMore(false)
          setHasFetched(false)
          setError(null)
          setIsLoading(false)
        }
        return
      }

      const requestId = ++requestIdRef.current
      if (append) setIsLoadingMore(true)
      else setIsLoading(true)
      setError(null)

      try {
        const result = config.fetch
          ? await config.fetch(query)
          : await fetchFromUrl(config.url!, query, config)
        if (requestId !== requestIdRef.current) return
        const next = result.options ?? []
        setOptions((prev) => (append ? mergeOptions(prev, next) : next))
        setHasMore(
          result.hasMore ??
            ((result.page ?? query.page) < (result.pageCount ?? 1)),
        )
        setHasFetched(true)
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        setError(err instanceof Error ? err.message : "Failed to load options")
        if (!append) setOptions([])
        setHasMore(false)
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false)
          setIsLoadingMore(false)
        }
      }
    },
    [canFetch, config, enabled],
  )

  React.useEffect(() => {
    if (!open || !enabled) return
    void runFetch({ search: debouncedSearch.trim(), page: 1, perPage }, false)
  }, [open, enabled, debouncedSearch, perPage, runFetch])

  const loadMore = React.useCallback(() => {
    if (!hasMore || isLoading || isLoadingMore) return
    const nextPage = page + 1
    setPage(nextPage)
    void runFetch(
      { search: debouncedSearch.trim(), page: nextPage, perPage },
      true,
    )
  }, [
    debouncedSearch,
    hasMore,
    isLoading,
    isLoadingMore,
    page,
    perPage,
    runFetch,
  ])

  return {
    enabled,
    search,
    onSearchChange,
    options,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    hasFetched,
    loadMore,
    minChars,
    canFetch: canFetch(search),
  }
}
