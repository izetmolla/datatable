# Review: `github.com/izetmolla/datatable`

**Date:** 2026-11-27  
**Go toolchain:** 1.27.4 (workspace) · module bumped from 1.26.4 → 1.27.4  
**Path:** `backend/pkg/datatable`

---

## Purpose

This module is the **server half of the Flowtrove DataTable contract**. The frontend (TanStack Table + nuqs) serializes pagination, sorting, and filters into URL query params; this package:

1. **Defines columns** the UI can render (`Column`, `ColumnMeta`, `GetColumns` → visibility map).
2. **Parses** those URL params into a normalized `TableQuery` (`ExtractQuery`, Fiber adapter `fiberv3query.Extract`).
3. **Compiles** filters/sorts into PostgreSQL WHERE / ORDER BY (`operators.go`, `order.go`, accent-insensitive search helpers).
4. **Executes** queries via GORM (`postgresql.Find[T]`) or raw SQL builders (`postgresql.FindRaw[T]`).

It deliberately stays transport-agnostic at the core (`ExtractQuery(rawURL string, …)`); Fiber v3 is an optional adapter.

```mermaid
flowchart LR
  FE[Admin console DataTable] -->|URL query| Fiber
  Fiber --> Extract[ExtractQuery / fiberv3query]
  Extract --> TQ[TableQuery]
  TQ --> Find[postgresql.Find]
  TQ --> Raw[postgresql.FindRaw]
  Find --> GORM
  Raw --> SQL[Raw SQL + joins]
  Cols[Column defs] --> Extract
  Cols --> Find
  Cols --> Raw
```

---

## Public surface (by concern)

| Concern | Entry points |
|---------|----------------|
| Columns / JSON rows | `Column`, `GetColumns`, `FormatContent`, `Bool` |
| Request parsing | `ExtractQuery`, `TableQuery`, `Sort`, `Filter` |
| SQL compilation | `ConditionsFromFilters`, `OrderByClause`, `FilterColumnNameByID`, … |
| Fiber | `adapters/fiberv3query.Extract` |
| GORM | `postgresql.Find`, `postgresql.FindRaw` |

Frontend pairing: `admin-console/.../components/datatable` via `serializeServerTableParams`.

---

## Strengths

- Clear TanStack alignment (sort `{id,desc}`, advanced filter groups, join operators).
- Parameterized filter path (`ConditionsFromFilters`) is the safe default for GORM.
- Nested filter groups (JSON + bracket) with solid test coverage at root.
- `FilterSQLColumn` / `SortSQLColumn` / empty-check overrides for computed columns.
- Generic `Find[T]` / `FindRaw[T]` already fit modern Go.

---

## Gaps found (pre-1.27 work)

| Severity | Issue |
|----------|--------|
| High | `FindRaw` struct path returned **empty pagination** (count only on map path) |
| High | `ConditionsFromFiltersWithoutargs` + `FindRaw` inlines literals — easy to misuse with untrusted input |
| Medium | `TableQuery.Search` parsed but **never applied** in `Find` / `FindRaw` |
| Medium | Dead `applyFilter` / `applyJSONBRoleGrantsFilter` duplicated live operator logic |
| Medium | Docs drift: `DefaultVisible` examples vs actual `Hidden` field; stale `GetColumns` comments |
| Medium | Hand-rolled insertion sorts for bracket indices; no `slices`/`maps` |
| Medium | Silent JSON parse failures in `ExtractQuery` |
| Low | Module on `go 1.26.4` while workspace is `1.27.4` |
| Low | No `postgresql/*_test.go` |
| Low | `RenderPagination` is an identity wrapper |

---

## Go 1.27 relevance

**1.27.4** is a security/bugfix point release (no new language APIs). Useful features come from **Go 1.27.0**:

| Feature | Use in this module |
|---------|-------------------|
| `go 1.27` / tidy 2-block requires | Align `go.mod` with workspace |
| Generic methods | `Columns.Map[R]`, `RawQueryBuilder.ScanInto[U]` |
| `encoding/json/v2` + `jsontext.Value` | Stricter, faster unmarshal for filters / `FormatContent` |
| `slices.Sorted` + `maps.Keys` | Replace insertion sorts for filter/sort index maps |
| stdlib `encoding/json` backed by v2 | Existing v1 imports still work; prefer explicit v2 in hot paths |

---

## Implemented in this pass

See commit / working tree:

1. `go.mod` → `go 1.27.4`
2. Review doc (this file)
3. `encoding/json/v2` for parse/format paths (`jsontext.Value` for polymorphic filter values)
4. Shared `sortedInts` via `slices.Sorted(maps.Keys(...))`
5. `Columns` type + generic `Map[R]` method; `TableQuery` pagination helpers
6. `FindRaw.Run` pagination for non-map `T`; remove dead filter helpers
7. Doc/comment fixes (`Hidden`, `GetColumns`)

## Follow-ups (not in this pass)

- [ ] Apply or remove `Search` from `TableQuery` API
- [ ] Parameterized WHERE for `FindRaw` (drop Withoutargs for untrusted filters)
- [ ] Integration tests under `postgresql/`
- [ ] Typed parse errors instead of silent skip
- [ ] Enforce `EnableSorting` / `EnableColumnFilter` in `ExtractQuery`
