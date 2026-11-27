package datatable

// NormalizedPage returns a 1-based page index (defaults to 1).
func (q TableQuery) NormalizedPage() int {
	if q.Page < 1 {
		return 1
	}
	return q.Page
}

// NormalizedPageSize returns the page size and whether all rows should be returned.
// Non-positive sizes (except PageSizeAll) default to 10.
func (q TableQuery) NormalizedPageSize() (size int, listAll bool) {
	if q.PageSize == PageSizeAll {
		return PageSizeAll, true
	}
	if q.PageSize < 1 {
		return 10, false
	}
	return q.PageSize, false
}

// Offset returns the SQL OFFSET for the current page (0 when listing all).
func (q TableQuery) Offset() int {
	size, listAll := q.NormalizedPageSize()
	if listAll {
		return 0
	}
	offset := (q.NormalizedPage() - 1) * size
	if offset < 0 {
		return 0
	}
	return offset
}

// BuildPagination builds a Pagination meta object from a total row count.
func (q TableQuery) BuildPagination(total int64) Pagination {
	page := q.NormalizedPage()
	limit, listAll := q.NormalizedPageSize()
	totalPages := 1
	effectiveLimit := limit
	if listAll {
		effectiveLimit = int(total)
		totalPages = 1
	} else if limit > 0 {
		totalPages = int((total + int64(limit) - 1) / int64(limit))
		if totalPages < 1 {
			totalPages = 1
		}
	}
	return Pagination{
		Page:       page,
		Limit:      effectiveLimit,
		Total:      total,
		TotalPages: totalPages,
		PageCount:  int64(totalPages),
	}
}
