package postgresql

import (
	"fmt"

	"github.com/izetmolla/datatable"
	"gorm.io/gorm"
)

// Find applies a datatable.TableQuery (pagination, sorting, filtering)
// to a GORM query and returns the list of items together with pagination.
//
// The columns slice must be the same one used to configure the
// datatable on the backend (GetUsersColumns, etc).
//
// Example:
//
//	columns, _ := getUsersColumns()
//	q, _ := datatable.ExtractQuery(c.OriginalURL(), columns)
//
//	users, pagination, err := postgresql.Find[models.User](cc.drivers.DB().Model(&models.User{}), q, columns)
//
//	return c.JSON(fiber.Map{
//	    "users":      users,
//	    "pagination": datatable.RenderPagination(pagination),
//	})
func Find[T any](db *gorm.DB, q datatable.TableQuery, columns []datatable.Column) ([]T, datatable.Pagination, error) {
	columnNameByID := datatable.SortColumnNameByID(columns)

	query := db

	// Apply filters (supports nested groups). Prefer parameterized ConditionsFromFilters.
	if where, args := datatable.ConditionsFromFilters(q.Filters, q.JoinOperator, columns); where != "" {
		query = query.Where(where, args...)
	}

	// Apply sorting (respecting order).
	for _, s := range q.Sorts {
		colName, ok := columnNameByID[s.ID]
		if !ok || colName == "" {
			continue
		}

		dir := "ASC"
		if s.Desc {
			dir = "DESC"
		}

		query = query.Order(fmt.Sprintf("%s %s", colName, dir))
	}

	// Compute total count before pagination.
	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, datatable.Pagination{}, err
	}

	page := q.NormalizedPage()
	limit, listAll := q.NormalizedPageSize()

	if !listAll {
		query = query.Limit(limit).Offset(q.Offset())
	}

	var items []T
	if err := query.Find(&items).Error; err != nil {
		return nil, datatable.Pagination{}, err
	}

	pagination := q.BuildPagination(total)
	if listAll {
		pagination.Page = page
	}
	return items, pagination, nil
}
