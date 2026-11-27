# datatable - **Server-side tables for Go.**

**TanStack Table–aligned query parsing, filtering, sorting, and pagination for Go backends**

![Documentation](https://img.shields.io/badge/docs-datatable.izetmolla.com-22d3ee?style=flat-square)![Go Reference](https://pkg.go.dev/badge/github.com/izetmolla/datatable.svg)![MIT License](https://img.shields.io/badge/license-MIT-2ee6b6?style=flat-square)![Author](https://img.shields.io/badge/author-Izet%20Molla-0ea5e9?style=flat-square)

[![datatable cover — Server-side tables for Go](docs/static/img/cover.svg)](https://datatable.izetmolla.com/)

Backend helpers for datatable UIs (TanStack Table–style). Parse pagination, multi-sort, and simple/advanced filters from the request URL, map columns to SQL, and run list queries with GORM / PostgreSQL helpers.

**Author:** [Izet Molla](https://izetmolla.com)

## Documentation

Full guides and API walkthroughs:

**https://datatable.izetmolla.com/**

| Topic | Link |
|-------|------|
| Documentation home | [datatable.izetmolla.com](https://datatable.izetmolla.com/) |
| Go API reference | [pkg.go.dev/github.com/izetmolla/datatable](https://pkg.go.dev/github.com/izetmolla/datatable) |

## Features

- **Column defs** aligned with TanStack Table (`ID`, `AccessorKey`, `Header`, visibility, meta, async options)
- **URL query parsing** — `page` / `pageSize`, indexed `sorting[...]`, simple `columnFilters[...]`, advanced `filters[...]`
- **Operators** matching frontend data-table config (`iLike`, `eq`, `inArray`, date/range, join `and`/`or`, …)
- **SQL helpers** — `ConditionsFromFilters`, `ColumnNameByID`, PostgreSQL `Find` / `FindRaw`
- **Fiber-friendly** — parse from `c.OriginalURL()` (or any raw URL string)

## Installation

**Go**

```bash
go get github.com/izetmolla/datatable
```

Requires the Go version declared in [`go.mod`](go.mod).

**React (shadcn CLI)**

```bash
bunx shadcn@latest add https://raw.githubusercontent.com/izetmolla/datatable/main/registry/v1.json
```

Or via GitHub registry address:

```bash
bunx shadcn@latest add izetmolla/datatable/datatable
```

See [docs — shadcn CLI](https://datatable.izetmolla.com/docs/react/shadcn-cli) and [`registry/`](./registry/).

## Quick start

```go
package main

import (
	"github.com/gofiber/fiber/v3"
	"github.com/izetmolla/datatable"
	"github.com/izetmolla/datatable/postgresql"
	"gorm.io/gorm"
)

func listUsers(c fiber.Ctx, db *gorm.DB) error {
	columns := []datatable.Column{
		{
			ID:                 "name",
			SQLColumn:          "CONCAT(first_name, ' ', last_name)",
			AccessorKey:        "name",
			Header:             "Name",
			EnableSorting:      true,
			EnableColumnFilter: true,
			Meta: &datatable.ColumnMeta{
				Label:       "Name",
				Variant:     "text",
				Placeholder: "Search user...",
			},
		},
		{
			ID:                 "email",
			AccessorKey:        "email",
			Header:             "Email",
			EnableSorting:      true,
			EnableColumnFilter: true,
			Meta:               &datatable.ColumnMeta{Label: "Email", Variant: "text"},
		},
	}

	q, err := datatable.ExtractQuery(c.OriginalURL(), columns)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	users, pagination, err := postgresql.Find[User](db.Model(&User{}), q, columns)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{
		"data":       users,
		"pagination": datatable.RenderPagination(pagination),
	})
}
```

### Hidden columns

Use `DefaultVisible: datatable.Bool(false)` for row keys / export fields that should stay off the grid by default:

```go
idColumn := datatable.Column{
	ID:             "id",
	AccessorKey:    "id",
	Header:         "ID",
	EnableHiding:   true,
	DefaultVisible: datatable.Bool(false),
}
```

### Building a WHERE clause yourself

```go
columnNameByID := datatable.ColumnNameByID(columns)
where, args := datatable.ConditionsFromFilters(q.Filters, q.JoinOperator, columnNameByID)
if where != "" {
	db = db.Where(where, args...)
}
```

## Development

Quality and release targets match the module Makefile:

```bash
make help          # list targets
make tidy fmt fix  # module + formatting
make vet lint test # static analysis + tests
make check         # tidy → fmt → fix → vet → lint → test

# Release (semver tag → git push → proxy.golang.org)
make publish           # patch bump (default)
make publish minor
make publish major
```

Useful env flags: `SKIP_CHECK=1`, `SKIP_PUSH=1`, `SKIP_PROXY=1`, `ALLOW_DIRTY=1`.

## License

MIT © **Izet Molla**. See [LICENSE](LICENSE).

---

[Documentation](https://datatable.izetmolla.com/) · [pkg.go.dev](https://pkg.go.dev/github.com/izetmolla/datatable) · [GitHub](https://github.com/izetmolla/datatable)
