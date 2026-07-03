package datatable

import (
	"fmt"
	"strings"
)

// OrderByClause builds a SQL ORDER BY fragment from sort state and column name mapping.
// Returns an empty string when there are no valid sorts.
func OrderByClause(sorts []Sort, columnNameByID map[string]string) string {
	if len(sorts) == 0 || columnNameByID == nil {
		return ""
	}

	parts := make([]string, 0, len(sorts))
	for _, s := range sorts {
		col, ok := columnNameByID[s.ID]
		if !ok || col == "" {
			continue
		}
		dir := "ASC"
		if s.Desc {
			dir = "DESC"
		}
		parts = append(parts, fmt.Sprintf("%s %s", col, dir))
	}

	if len(parts) == 0 {
		return ""
	}

	return " ORDER BY " + strings.Join(parts, ", ")
}

// SortColumnNameByID builds a map from column ID and AccessorKey to the DB expression
// used in ORDER BY. Only columns with EnableSorting true are included. SortSQLColumn
// takes precedence over SQLColumn when set.
func SortColumnNameByID(columns []Column) map[string]string {
	m := make(map[string]string, len(columns)*2)
	for _, c := range columns {
		if !c.EnableSorting {
			continue
		}
		name := c.SortSQLColumn
		if name == "" {
			name = c.SQLColumn
		}
		if name == "" {
			name = c.AccessorKey
		}
		if name == "" {
			name = c.ID
		}
		if name == "" {
			continue
		}
		if c.ID != "" {
			m[c.ID] = name
		}
		if c.AccessorKey != "" {
			m[c.AccessorKey] = name
		}
	}
	return m
}
