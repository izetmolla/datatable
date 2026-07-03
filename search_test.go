package datatable

import "testing"

func TestPostgreSQLFoldExpr(t *testing.T) {
	expr := PostgreSQLFoldExpr("first_name")
	if expr != "unaccent(lower(first_name))" {
		t.Fatalf("PostgreSQLFoldExpr() = %q", expr)
	}

	if PostgreSQLFoldParam() != "unaccent(lower(?))" {
		t.Fatalf("PostgreSQLFoldParam() = %q", PostgreSQLFoldParam())
	}
}

func TestPostgreSQLLikePattern(t *testing.T) {
	if got := PostgreSQLLikePattern(" cadri "); got != "%cadri%" {
		t.Fatalf("PostgreSQLLikePattern() = %q", got)
	}
}

func TestPostgreSQLAccentInsensitiveLikeLiteral(t *testing.T) {
	clause := PostgreSQLAccentInsensitiveLikeLiteral("last_name", "%smith%")
	if clause != "unaccent(lower(last_name)) LIKE unaccent(lower('%smith%'))" {
		t.Fatalf("got %q", clause)
	}
}
