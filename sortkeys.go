package datatable

import (
	"maps"
	"slices"
)

// sortedInts returns the keys of m in ascending order.
// Uses Go 1.23+ maps.Keys + slices.Sorted (preferred over hand-rolled insertion sort).
func sortedInts[V any](m map[int]V) []int {
	if len(m) == 0 {
		return nil
	}
	return slices.Sorted(maps.Keys(m))
}
