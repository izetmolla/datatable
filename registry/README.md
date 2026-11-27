# DataTable shadcn registry

Distribute the React DataTable block from [`github.com/izetmolla/datatable`](https://github.com/izetmolla/datatable).

| Artifact | Schema | Use |
|----------|--------|-----|
| [`../registry.json`](../registry.json) | [registry.json](https://ui.shadcn.com/schema/registry.json) | GitHub catalog → `shadcn add izetmolla/datatable/datatable` |
| [`v1.json`](./v1.json) | [registry-item.json](https://ui.shadcn.com/schema/registry-item.json) | Raw URL install (inlined file contents) |
| [`../ui/datatable/`](../ui/datatable/) | source | Files referenced by the root catalog |

## CLI install

### Raw URL (recommended for a pinned v1 payload)

```bash
bunx shadcn@latest add https://raw.githubusercontent.com/izetmolla/datatable/main/registry/v1.json
```

```bash
npx shadcn@latest add https://raw.githubusercontent.com/izetmolla/datatable/main/registry/v1.json
```

### GitHub registry address

```bash
bunx shadcn@latest add izetmolla/datatable/datatable
```

```bash
bunx shadcn@latest list izetmolla/datatable
bunx shadcn@latest view izetmolla/datatable/datatable
```

## Layout

```
registry.json          # root catalog (paths only, for GitHub)
registry/v1.json       # installable item (with content, for raw URL)
ui/datatable/**        # React source synced for the GitHub catalog
```

Regenerate `v1.json` after changing UI sources (from the package root):

```bash
python3 scripts/build-registry.py
```
