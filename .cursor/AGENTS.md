# Datatable package — AI context

Backend helpers for **Flowtrove / TanStack Table** server-side datatables. Pair with frontend `packages/flowtrove` datatable components.

## Project-wide docs (use from anywhere in the repo)

| Doc | Path |
|-----|------|
| **Backend DataTable (start here)** | [../../../../.cursor/skills/implement-datatable-backend/SKILL.md](../../../../.cursor/skills/implement-datatable-backend/SKILL.md) |
| Full-stack skill | [../../../../.cursor/skills/implement-datatable/SKILL.md](../../../../.cursor/skills/implement-datatable/SKILL.md) |
| Doc map | [../../../../.cursor/skills/implement-datatable/reference.md](../../../../.cursor/skills/implement-datatable/reference.md) |
| Project rules | [../../../../.cursor/rules/datatable-backend-core.mdc](../../../../.cursor/rules/datatable-backend-core.mdc), [datatable-backend-app-integration.mdc](../../../../.cursor/rules/datatable-backend-app-integration.mdc) |
| Project AI index | [../../../../.cursor/AGENTS.md](../../../../.cursor/AGENTS.md) |
| Frontend | [../../../../packages/flowtrove/src/components/datatable/.cursor/AGENTS.md](../../../../packages/flowtrove/src/components/datatable/.cursor/AGENTS.md) |

## Documentation map

| Doc | Use when |
|-----|----------|
| [skills/implement-datatable/SKILL.md](skills/implement-datatable/SKILL.md) | **Start here** — columns + list checklist |
| [skills/implement-datatable/reference.md](skills/implement-datatable/reference.md) | Query params, operators, column fields |
| [skills/implement-datatable/examples.md](skills/implement-datatable/examples.md) | Handler patterns |
| [reviews/package-purpose-and-go127.md](reviews/package-purpose-and-go127.md) | Package purpose review, gaps, Go 1.27.4 migration notes |

## When implementing a new table in an app

1. Read [skills/implement-datatable/SKILL.md](skills/implement-datatable/SKILL.md) and follow its checklist.
2. Use [skills/implement-datatable/reference.md](skills/implement-datatable/reference.md) for query params, operators, and column fields.
3. Copy patterns from [skills/implement-datatable/examples.md](skills/implement-datatable/examples.md) and existing modules:
   - `backends/app/modules/cadmin/users/list/`
   - `backends/app/modules/contracts/internal/students/list/`

## Package layout

| Path | Role |
|------|------|
| `datatable.go` | `Column`, `ColumnMeta`, `GetColumns`, `FormatContent`, pagination |
| `query.go` | `TableQuery`, `ExtractQuery` |
| `operators.go` | Filter SQL builders, operator constants |
| `order.go` | `OrderByClause` |
| `filters_*.go` | Advanced filter groups, JSON parsing |
| `postgresql/` | `Find`, `FindRaw` GORM helpers |

## App integration (required)

- Parse requests with `github.com/izetmolla/datatable/adapters/fiberv3query`.**Extract** (preferred) or `datatable.ExtractQuery(c.OriginalURL(), columns)`.
- Return columns via `datatable.GetColumns(columns)` from a `Get*Columns` handler.
- Return list data as `{ "data": [...], "pagination": datatable.RenderPagination(p) }`.
- Use the **same** `columns` slice for columns endpoint, `Extract`, and `postgresql.Find` / `FindRaw`.

## Rules

- [rules/datatable-core.mdc](rules/datatable-core.mdc) — this package
- [rules/datatable-app-integration.mdc](rules/datatable-app-integration.mdc) — `backends/app/**` consumers
- Project: [../../../../.cursor/rules/datatable-backend-core.mdc](../../../../.cursor/rules/datatable-backend-core.mdc), [datatable-backend-app-integration.mdc](../../../../.cursor/rules/datatable-backend-app-integration.mdc)
