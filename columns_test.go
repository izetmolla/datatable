package datatable

import "testing"

func TestColumnsMapGenericMethod(t *testing.T) {
	cols := Columns{
		{ID: "id", Header: "ID"},
		{ID: "name", Header: "Name", Hidden: true},
	}

	headers := cols.Map(func(c Column) string { return c.Header })
	if len(headers) != 2 || headers[0] != "ID" || headers[1] != "Name" {
		t.Fatalf("Map headers = %#v", headers)
	}

	ids := cols.IDs()
	if len(ids) != 2 || ids[0] != "id" || ids[1] != "name" {
		t.Fatalf("IDs = %#v", ids)
	}

	keys := cols.ValidKeys()
	if _, ok := keys["name"]; !ok {
		t.Fatal("expected name in ValidKeys")
	}
}

func TestTableQueryPaginationHelpers(t *testing.T) {
	q := TableQuery{Page: 2, PageSize: 10}
	if q.NormalizedPage() != 2 {
		t.Fatalf("page = %d", q.NormalizedPage())
	}
	if q.Offset() != 10 {
		t.Fatalf("offset = %d", q.Offset())
	}
	p := q.BuildPagination(25)
	if p.TotalPages != 3 || p.PageCount != 3 || p.Limit != 10 {
		t.Fatalf("pagination = %#v", p)
	}

	all := TableQuery{Page: 1, PageSize: PageSizeAll}
	if off := all.Offset(); off != 0 {
		t.Fatalf("list-all offset = %d", off)
	}
	ap := all.BuildPagination(7)
	if ap.Limit != 7 || ap.TotalPages != 1 {
		t.Fatalf("list-all pagination = %#v", ap)
	}
}
