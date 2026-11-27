#!/usr/bin/env bash
# Sync React DataTable sources from Admin Console into this package for the GitHub registry.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${ROOT}/../../apps/admin-console/frontend/src/components/datatable"
DEST="${ROOT}/ui/datatable"

if [[ ! -d "$SRC" ]]; then
  echo "Admin Console datatable not found at: $SRC" >&2
  exit 1
fi

rm -rf "$DEST"
mkdir -p "$DEST"
cd "$SRC"
find . -type f \
  ! -path './.cursor/*' \
  ! -name '*.test.ts' \
  ! -name '*.test.tsx' \
  ! -name '*.spec.ts' \
  ! -name '*.spec.tsx' \
  ! -path './node_modules/*' | while read -r f; do
  mkdir -p "$DEST/$(dirname "$f")"
  cp "$f" "$DEST/$f"
done

python3 "${ROOT}/scripts/build-registry.py"
echo "Synced UI → ui/datatable and rebuilt registry.json + registry/v1.json"
