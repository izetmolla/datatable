# datatable documentation

Docusaurus site for **github.com/izetmolla/datatable** (Go) and the Admin Console React `DataTable`.

## Development

```bash
bun install
bun run start
```

## Build

```bash
bun install
bun run build
bun run serve
```

Cloudflare Pages: root directory `docs`, build command `bun install && bun run build`, output `build`. `future.faster.swcHtmlMinimizer` is off so SWC native-binding cache checks do not break the CI image.

Site URL: [https://datatable.izetmolla.com](https://datatable.izetmolla.com)
