package postgresql

import (
	"fmt"
	"reflect"
	"strings"

	"github.com/izetmolla/datatable"
	"gorm.io/gorm"
)

// RawQueryBuilder builds a raw SQL query with optional joins.
// Use FindRaw(...) then chain AddJoin(...) and call Run() to execute.
type RawQueryBuilder[T any] struct {
	db      *gorm.DB
	q       datatable.TableQuery
	columns []datatable.Column
	table   string
	where   string
	joins   []string
	limit   string
}

// FindRaw starts a raw query for the given table. Chain AddJoin(...) then call Run().
//
// For raw SQL with multiple columns, use FindRaw[map[string]any](...) so each row
// is returned as a map from column name to value. Example: FindRaw[map[string]any](...).Run()
func FindRaw[T any](db *gorm.DB, q datatable.TableQuery, columns []datatable.Column, table string) *RawQueryBuilder[T] {
	if q.Page < 1 {
		q.Page = 1
	}

	limitClause := ""
	if q.PageSize == datatable.PageSizeAll {
		limitClause = ""
	} else {
		if q.PageSize < 1 {
			q.PageSize = 10
		}
		limitClause = fmt.Sprintf("LIMIT %d OFFSET %d", q.PageSize, (q.Page-1)*q.PageSize)
	}

	return &RawQueryBuilder[T]{
		db:      db,
		q:       q,
		columns: columns,
		table:   table,
		joins:   nil,
		limit:   limitClause,
		where:   datatable.ConditionsFromFiltersWithoutargs(q.Filters, q.JoinOperator, columns),
	}
}

// AddJoin appends a join clause (e.g. "LEFT JOIN departments ON users.department_id = departments.id").
// Returns the same builder so you can chain: FindRaw(...).AddJoin("...").AddJoin("...").Run()
func (b *RawQueryBuilder[T]) AddJoin(join string) *RawQueryBuilder[T] {
	if strings.TrimSpace(join) != "" {
		b.joins = append(b.joins, strings.TrimSpace(join))
	}
	return b
}

// AddWhere ANDs a static SQL condition into the query WHERE clause.
func (b *RawQueryBuilder[T]) AddWhere(condition string) *RawQueryBuilder[T] {
	condition = strings.TrimSpace(condition)
	if condition == "" {
		return b
	}
	if b.where != "" {
		b.where = fmt.Sprintf("(%s) AND (%s)", b.where, condition)
		return b
	}
	b.where = condition
	return b
}

// Run builds the SQL (with all added joins), runs the query, and returns the list, pagination, and error.
//
// When T is map[string]any, each row is scanned into a map (column name -> value), which works for
// raw SELECTs with any number of columns. Use FindRaw[map[string]any](...).Run() for that case.
func (b *RawQueryBuilder[T]) Run() ([]T, datatable.Pagination, error) {
	sql, totalSQL := b.buildSQL()

	// When T is map[string]any, we scan each row into a map (one pointer per column).
	typ := reflect.TypeFor[T]()
	if typ.Kind() == reflect.Map && typ.Key().Kind() == reflect.String {
		return b.runScanIntoMaps(sql, totalSQL)
	}
	// Otherwise use Gorm's Scan into a slice of T (works for structs with matching fields).
	var dest []T
	if err := b.db.Raw(sql).Scan(&dest).Error; err != nil {
		return nil, datatable.Pagination{}, err
	}
	pagination, err := b.paginationFromCount(totalSQL)
	if err != nil {
		return nil, datatable.Pagination{}, err
	}
	return dest, pagination, nil
}

// ScanInto runs the query and maps each row of type T into U via fn.
// Generic method (Go 1.27) — keeps transforms on the builder without a package-level helper.
func (b *RawQueryBuilder[T]) ScanInto[U any](fn func(T) U) ([]U, datatable.Pagination, error) {
	rows, pagination, err := b.Run()
	if err != nil {
		return nil, datatable.Pagination{}, err
	}
	out := make([]U, 0, len(rows))
	for _, row := range rows {
		out = append(out, fn(row))
	}
	return out, pagination, nil
}

func (b *RawQueryBuilder[T]) buildSQL() (querySQL, totalSQL string) {
	var sql strings.Builder
	var totalSql strings.Builder

	fmt.Fprintf(&sql, "SELECT %s FROM %s", createSelect(b.columns), b.table)
	for _, j := range b.joins {
		fmt.Fprintf(&sql, " %s", j)
	}
	if b.where != "" {
		fmt.Fprintf(&sql, " WHERE %s", b.where)
	}
	if orderBy := datatable.OrderByClause(b.q.Sorts, datatable.SortColumnNameByID(b.columns)); orderBy != "" {
		fmt.Fprintf(&sql, "%s", orderBy)
	}
	if b.limit != "" {
		fmt.Fprintf(&sql, " %s\n", b.limit)
	} else {
		fmt.Fprintf(&sql, "\n")
	}

	fmt.Fprintf(&totalSql, "SELECT COUNT(*) FROM %s", b.table)
	for _, j := range b.joins {
		fmt.Fprintf(&totalSql, " %s", j)
	}
	if b.where != "" {
		fmt.Fprintf(&totalSql, " WHERE %s", b.where)
	}
	return sql.String(), totalSql.String()
}

func (b *RawQueryBuilder[T]) paginationFromCount(totalSQL string) (datatable.Pagination, error) {
	total, pageCount, err := b.getPageCalculation(totalSQL, int64(b.q.PageSize))
	if err != nil {
		return datatable.Pagination{}, err
	}
	p := b.q.BuildPagination(total)
	p.PageCount = pageCount
	p.TotalPages = int(pageCount)
	return p, nil
}

// runScanIntoMaps runs the raw SQL and scans each row into map[string]any, then returns []T.
func (b *RawQueryBuilder[T]) runScanIntoMaps(sql string, totalSql string) ([]T, datatable.Pagination, error) {
	rows, err := b.db.Raw(sql).Rows()
	if err != nil {
		return nil, datatable.Pagination{}, err
	}
	defer rows.Close()

	cols, err := rows.Columns()
	if err != nil {
		return nil, datatable.Pagination{}, err
	}

	data := make([]T, 0)
	// One pointer per column so Scan can write into them.
	dest := make([]any, len(cols))
	destPtrs := make([]any, len(cols))
	for i := range dest {
		destPtrs[i] = &dest[i]
	}

	for rows.Next() {
		if err := rows.Scan(destPtrs...); err != nil {
			return nil, datatable.Pagination{}, err
		}
		row := make(map[string]any, len(cols))
		for i, c := range cols {
			v := dest[i]
			if b, ok := v.([]byte); ok {
				row[c] = string(b)
			} else {
				row[c] = v
			}
		}
		next, err := appendRawRow(data, row)
		if err != nil {
			return nil, datatable.Pagination{}, err
		}
		data = next
	}

	pagination, err := b.paginationFromCount(totalSql)
	if err != nil {
		return nil, datatable.Pagination{}, err
	}
	return data, pagination, nil
}

func createSelect(columns []datatable.Column) string {
	selects := make([]string, 0)
	for _, column := range columns {
		if column.SQLColumn != "" {
			selects = append(selects, fmt.Sprintf("%s as %s", column.SQLColumn, column.ID))
			continue
		}
		selects = append(selects, fmt.Sprintf("%s", column.ID))
	}
	return strings.Join(selects, ", ")
}

func (b *RawQueryBuilder[T]) getPageCalculation(totalSql string, perPage int64) (int64, int64, error) {
	var total int64 = 0
	if err := b.db.
		Raw(totalSql).
		Scan(&total).Error; err != nil {
		return 0, 0, err
	}
	if total == 0 {
		return total, 1, nil
	}
	if perPage == datatable.PageSizeAll {
		return total, 1, nil
	}
	if total%perPage == 0 {
		return total, total / perPage, nil
	}
	return total, (total / perPage) + 1, nil
}

func appendRawRow[T any](data []T, row map[string]any) ([]T, error) {
	typed, ok := any(row).(T)
	if !ok {
		var zero T
		return data, fmt.Errorf("datatable: cannot convert row to %T", zero)
	}
	return append(data, typed), nil
}
