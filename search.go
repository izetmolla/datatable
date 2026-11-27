package datatable

import (
	"fmt"
	"strings"
)

// PostgreSQLFoldExpr returns SQL that lowercases and removes accents using the
// unaccent extension. Callers must ensure the extension exists, e.g.:
//
//	CREATE EXTENSION IF NOT EXISTS unaccent
//
// Flowtrove apps do this via database.EnsurePostgresExtensions / AutoMigrate.
func PostgreSQLFoldExpr(expr string) string {
	if expr == "" {
		return "''"
	}

	return fmt.Sprintf("unaccent(lower(%s))", expr)
}

// PostgreSQLFoldParam returns SQL for folding a bound parameter the same way.
func PostgreSQLFoldParam() string {
	return "unaccent(lower(?))"
}

// PostgreSQLLikePattern wraps a search keyword for accent-insensitive LIKE.
func PostgreSQLLikePattern(keyword string) string {
	return "%" + strings.TrimSpace(keyword) + "%"
}

// PostgreSQLAccentInsensitiveLike returns SQL for accent-insensitive LIKE on columnExpr.
func PostgreSQLAccentInsensitiveLike(columnExpr string) string {
	return PostgreSQLFoldExpr(columnExpr) + " LIKE " + PostgreSQLFoldParam()
}

// PostgreSQLAccentInsensitiveNotLike returns SQL for accent-insensitive NOT LIKE on columnExpr.
func PostgreSQLAccentInsensitiveNotLike(columnExpr string) string {
	return PostgreSQLFoldExpr(columnExpr) + " NOT LIKE " + PostgreSQLFoldParam()
}

// PostgreSQLAccentInsensitiveLikeLiteral returns SQL for raw queries with an inlined pattern.
func PostgreSQLAccentInsensitiveLikeLiteral(columnExpr, pattern string) string {
	return PostgreSQLFoldExpr(columnExpr) + " LIKE unaccent(lower(" + quoteSearchSQLLiteral(pattern) + "))"
}

// PostgreSQLAccentInsensitiveNotLikeLiteral returns SQL for raw NOT LIKE with an inlined pattern.
func PostgreSQLAccentInsensitiveNotLikeLiteral(columnExpr, pattern string) string {
	return PostgreSQLFoldExpr(columnExpr) + " NOT LIKE unaccent(lower(" + quoteSearchSQLLiteral(pattern) + "))"
}

func quoteSearchSQLLiteral(value string) string {
	return "'" + strings.ReplaceAll(strings.ReplaceAll(value, `\`, `\\`), `'`, `''`) + "'"
}
