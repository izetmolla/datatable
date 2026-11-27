#!/usr/bin/env python3
"""Build root registry.json (paths only) and registry/v1.json (with content)."""

from __future__ import annotations

import json
import sys
from pathlib import Path

PKG = Path(__file__).resolve().parents[1]
SRC = PKG / "ui" / "datatable"
EXCLUDE_SUFFIXES = {".test.ts", ".test.tsx", ".spec.ts", ".spec.tsx"}

DEPS = [
    "@base-ui/react",
    "@dnd-kit/core",
    "@dnd-kit/modifiers",
    "@dnd-kit/sortable",
    "@dnd-kit/utilities",
    "@radix-ui/react-slot",
    "@tanstack/react-query",
    "@tanstack/react-table",
    "class-variance-authority",
    "cn",
    "date-fns",
    "lucide-react",
    "motion",
    "nuqs",
    "react-day-picker",
    "zod",
]
REGISTRY_DEPS = [
    "badge",
    "calendar",
    "checkbox",
    "command",
    "dropdown-menu",
    "input",
    "label",
    "popover",
    "select",
    "separator",
    "skeleton",
    "slider",
    "table",
    "tooltip",
]


def classify(rel: Path) -> str:
    parts = rel.parts
    if parts[0] == "hooks":
        return "registry:hook"
    if parts[0] in {"lib", "types", "config"}:
        return "registry:lib"
    if parts[0] == "components" and len(parts) >= 2 and parts[1] == "ui":
        return "registry:ui"
    if parts[0] in {"context", "components"} or rel.name == "index.tsx":
        return "registry:component"
    return "registry:file"


def main() -> int:
    if not SRC.is_dir():
        print(f"missing UI source: {SRC}", file=sys.stderr)
        return 1

    files_no_content = []
    files_with_content = []
    for path in sorted(SRC.rglob("*")):
        if not path.is_file():
            continue
        if any(str(path).endswith(s) for s in EXCLUDE_SUFFIXES):
            continue
        if path.suffix not in {".ts", ".tsx"}:
            continue
        rel = path.relative_to(SRC)
        ftype = classify(rel)
        repo_path = f"ui/datatable/{rel.as_posix()}"
        target = f"@components/datatable/{rel.as_posix()}"
        files_no_content.append({"path": repo_path, "type": ftype, "target": target})
        files_with_content.append(
            {
                "path": repo_path,
                "content": path.read_text(encoding="utf-8"),
                "type": ftype,
                "target": target,
            }
        )

    docs = (
        "## DataTable\n\n"
        "```bash\n"
        "bunx shadcn@latest add https://raw.githubusercontent.com/izetmolla/datatable/main/registry/v1.json\n"
        "bunx shadcn@latest add izetmolla/datatable/datatable\n"
        "```\n"
    )
    meta = {
        "name": "datatable",
        "type": "registry:block",
        "title": "DataTable",
        "description": (
            "Self-contained server/client DataTable for React "
            "(TanStack Table + nuqs + React Query)."
        ),
        "author": "Izet Molla (https://izetmolla.com)",
        "dependencies": DEPS,
        "registryDependencies": REGISTRY_DEPS,
        "categories": ["datatable", "table", "filters", "tanstack"],
        "docs": docs,
    }

    root = {
        "$schema": "https://ui.shadcn.com/schema/registry.json",
        "name": "datatable",
        "homepage": "https://datatable.izetmolla.com",
        "items": [{**meta, "files": files_no_content}],
    }
    (PKG / "registry.json").write_text(
        json.dumps(root, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    v1 = {
        "$schema": "https://ui.shadcn.com/schema/registry-item.json",
        **meta,
        "files": files_with_content,
        "meta": {
            "import": "@/components/datatable",
            "goModule": "github.com/izetmolla/datatable",
            "version": "v1",
            "rawUrl": "https://raw.githubusercontent.com/izetmolla/datatable/main/registry/v1.json",
            "githubAdd": "izetmolla/datatable/datatable",
        },
    }
    out = PKG / "registry" / "v1.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(v1, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {PKG / 'registry.json'} ({len(files_no_content)} files)")
    print(f"wrote {out} ({out.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
