package datatable

// Columns is a typed column set with Go 1.27 generic helpers.
type Columns []Column

// Lookup maps column ID and AccessorKey to the full Column definition.
func (cols Columns) Lookup() map[string]Column {
	return ColumnByID(cols)
}

// ValidKeys returns the set of IDs and accessor keys accepted for sort/filter validation.
func (cols Columns) ValidKeys() map[string]struct{} {
	out := make(map[string]struct{}, len(cols)*2)
	for _, c := range cols {
		if c.ID != "" {
			out[c.ID] = struct{}{}
		}
		if c.AccessorKey != "" {
			out[c.AccessorKey] = struct{}{}
		}
	}
	return out
}

// Map applies fn to every column and returns the results.
// Generic method (Go 1.27): keeps transforms namespaced on the column set.
func (cols Columns) Map[R any](fn func(Column) R) []R {
	out := make([]R, 0, len(cols))
	for _, c := range cols {
		out = append(out, fn(c))
	}
	return out
}

// IDs returns non-empty column IDs in definition order.
func (cols Columns) IDs() []string {
	out := make([]string, 0, len(cols))
	for _, c := range cols {
		if c.ID != "" {
			out = append(out, c.ID)
		}
	}
	return out
}
