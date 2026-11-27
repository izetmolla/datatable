package datatable

import jsonv2 "encoding/json/v2"

// PageSizeAll is the sentinel page size meaning "return all rows" (no LIMIT/OFFSET).
const PageSizeAll = -1

// ColumnMeta holds UI/filter metadata for a column (TanStack Table–style).
// Used for labels, input variant, placeholder, and select options.
type ColumnMeta struct {
	Label       string       `json:"label"`
	Variant     string       `json:"variant"`
	Placeholder string       `json:"placeholder,omitempty"`
	Options     []OptionItem `json:"options,omitempty"`

	// AsyncOptions enables remote searchable select/multiSelect options.
	// When enabled (and URL is set), the frontend does not rely on Options for the
	// dropdown body; it GETs options on search (debounced) with pagination instead.
	AsyncOptions *AsyncOptions `json:"asyncOptions,omitempty"`

	// Hidden hides this column's filter input from the simple filter toolbar
	// (it is still usable in advanced filters). The column itself is unaffected.
	Hidden bool `json:"hidden,omitempty"`

	// Disabled renders the filter input in a disabled (read-only) state on the frontend.
	// Use to show that filtering is currently unavailable (e.g. a dependent option set
	// has not been resolved yet) without removing the input from the UI.
	Disabled bool `json:"disabled,omitempty"`

	// FilterBy declares that this column's options depend on another column's filter value.
	// When the referenced column's filter changes, the frontend will refetch the columns
	// endpoint, forwarding the referenced filter value as a query parameter so the backend
	// can recompute Options accordingly (e.g. faculties depend on study_level).
	FilterBy string `json:"filterBy,omitempty"`

	// Editable enables double-click inline editing on the frontend when onCellEdit is set.
	// Use true for a text editor (or select/multiSelect when Variant+Options match),
	// or pass a CellEditorConfig-shaped object: { "type": "select", "options": [...] }.
	Editable any `json:"editable,omitempty"`
}

type OptionItem struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

// AsyncOptions configures remote option loading for select / multiSelect filters.
type AsyncOptions struct {
	// Enabled turns on async option search. When false/omitted with no URL, static Options are used.
	Enabled bool `json:"enabled,omitempty"`
	// URL is a relative API path for GET option search (e.g. "/users/list/filter-options/city").
	URL string `json:"url,omitempty"`
	// SearchParam query key for the search string (default "search").
	SearchParam string `json:"searchParam,omitempty"`
	// PageParam query key for the page number (default "page").
	PageParam string `json:"pageParam,omitempty"`
	// PerPageParam query key for page size (default "perPage").
	PerPageParam string `json:"perPageParam,omitempty"`
	// PerPage is the page size requested by the client (default 20).
	PerPage int `json:"perPage,omitempty"`
	// DebounceMs delays search requests while typing (default 300).
	DebounceMs int `json:"debounceMs,omitempty"`
	// MinChars requires at least N characters before fetching (default 0).
	MinChars int `json:"minChars,omitempty"`
	// FetchOnOpen fetches the first page with an empty search when the popover opens.
	// When false, options load only after the user types (respecting MinChars).
	FetchOnOpen bool `json:"fetchOnOpen,omitempty"`
}

// Column is the backend column definition for the datatable (TanStack Table–aligned).
// Returned by Get*Columns and used for query validation, SQL mapping, and frontend column defs.
type Column struct {
	// ID is the stable column id (used in sorting/filtering state and as key).
	ID string `json:"id"`
	// SQLColumn is the DB expression for SELECT (e.g. "first_name", "CONCAT(a,b)").
	// If empty, ID (or AccessorKey) is used as the column name.
	SQLColumn string `json:"sqlColumn,omitempty"`
	// FilterSQLColumn overrides SQLColumn for WHERE filters when the displayed value
	// differs from the value stored in filter state (e.g. show name, filter by id).
	FilterSQLColumn string `json:"filterSQLColumn,omitempty"`
	// SortSQLColumn overrides SQLColumn for ORDER BY when the SELECT expression
	// is not sortable (e.g. JSON aggregates). Only used when EnableSorting is true.
	SortSQLColumn string `json:"sortSQLColumn,omitempty"`
	// IsEmptySQL overrides the SQL used for isEmpty filters on computed columns.
	IsEmptySQL string `json:"isEmptySQL,omitempty"`
	// IsNotEmptySQL overrides the SQL used for isNotEmpty filters on computed columns.
	IsNotEmptySQL string `json:"isNotEmptySQL,omitempty"`

	// IsJSON indicates that the column is a JSON column.
	IsJSON bool `json:"isJSON,omitempty"`
	// AccessorKey is the key to access row data (TanStack accessorKey). Usually same as ID.
	AccessorKey string `json:"accessorKey"`
	// Header is the visible column header text.
	Header string `json:"header"`
	// Footer is optional footer content (TanStack footer).
	Footer string `json:"footer,omitempty"`

	// EnableSorting allows this column to be used in sort state.
	EnableSorting bool `json:"enableSorting"`
	// EnableColumnFilter allows this column to be used in column filters.
	EnableColumnFilter bool `json:"enableColumnFilter"`

	EnableOnlyAdvancedFilters bool `json:"enableOnlyAdvancedFilters"`
	// EnableHiding allows the column to be shown/hidden (e.g. column visibility UI).
	EnableHiding bool `json:"enableHiding"`

	// Size / MinSize / MaxSize for column sizing (TanStack column sizing).
	Size    int `json:"size,omitempty"`
	MinSize int `json:"minSize,omitempty"`
	MaxSize int `json:"maxSize,omitempty"`

	// Pinned pins the column left or right (TanStack column pinning). Values: "left", "right", "".
	Pinned string `json:"pinned,omitempty"`

	Hidden bool        `json:"hidden,omitempty"`
	Meta   *ColumnMeta `json:"meta,omitempty"`
}

type Pagination struct {
	Page       int   `json:"page"`
	Limit      int   `json:"limit"`
	Total      int64 `json:"total"`
	TotalPages int   `json:"total_pages"`
	PageCount  int64 `json:"pageCount"`
}

// RenderPagination returns pagination suitable for JSON responses.
// Prefer TableQuery.BuildPagination when constructing from a total count.
func RenderPagination(pagination Pagination) Pagination {
	return pagination
}

// Bool returns a pointer to b (optional bool fields / API helpers).
func Bool(b bool) *bool { return &b }

// Example: column that is not rendered on the table (e.g. row id for keys).
//
// Include it in your columns slice so the backend can use it for filtering/sorting
// and the frontend has a stable row key; set Hidden: true so the column is omitted
// from default columnVisibility (GetColumns sets visibility to !Hidden).
//
//	idColumn := datatable.Column{
//		ID:                 "id",
//		AccessorKey:        "id",
//		Header:             "ID",
//		EnableSorting:      true,
//		EnableColumnFilter: false,
//		EnableHiding:       true,
//		Hidden:             true, // not visible by default
//	}

type GetColumnsType struct {
	Columns          []Column        `json:"columns"`
	ColumnVisibility map[string]bool `json:"columnVisibility"`
}

// GetColumns returns columns plus a columnVisibility map (id → visible).
// Hidden columns are included in Columns but marked false in ColumnVisibility.
func GetColumns(columns []Column) GetColumnsType {
	out := GetColumnsType{
		Columns:          make([]Column, 0, len(columns)),
		ColumnVisibility: make(map[string]bool, len(columns)),
	}
	for _, c := range columns {
		out.Columns = append(out.Columns, c)
		if c.ID != "" {
			out.ColumnVisibility[c.ID] = !c.Hidden
		}
	}
	return out
}

// FormatContent updates content in place. content is a slice of rows; each row is a map with keys = column IDs (or AccessorKey).
// For each row, values at keys for columns with IsJSON true are parsed as JSON and replaced. Nil rows are skipped.
// JSON column keys are computed once for efficiency.
func FormatContent(content *[]map[string]any, columns []Column) {
	if content == nil || len(columns) == 0 {
		return
	}
	// Precompute keys for JSON columns so we don't scan all columns per row.
	jsonKeys := make([]string, 0, len(columns))
	for _, c := range columns {
		if !c.IsJSON {
			continue
		}
		key := c.AccessorKey
		if key == "" {
			key = c.ID
		}
		if key != "" {
			jsonKeys = append(jsonKeys, key)
		}
	}
	if len(jsonKeys) == 0 {
		return
	}
	for i := range *content {
		row := (*content)[i]
		if row == nil {
			continue
		}
		for _, key := range jsonKeys {
			v := row[key]
			switch val := v.(type) {
			case string:
				var parsed any
				if err := jsonv2.Unmarshal([]byte(val), &parsed); err == nil {
					row[key] = parsed
				}
			case []byte:
				var parsed any
				if err := jsonv2.Unmarshal(val, &parsed); err == nil {
					row[key] = parsed
				}
			}
		}
	}
}
