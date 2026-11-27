import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'datatable',
  tagline: 'Server-side tables for Go + React — TanStack-aligned filtering, sorting, and pagination',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
    // Cloudflare Pages (and similar CI) reject SWC's native-binding cache roots
    // (/tmp, /opt/buildhome/.cache) → @swc/html fails with ERR_SWC_NATIVE_CACHE.
    // Keep Faster; use html-minifier-terser for HTML instead.
    faster: {
      swcHtmlMinimizer: false,
    },
  },

  url: 'https://datatable.izetmolla.com',
  baseUrl: '/',

  organizationName: 'izetmolla',
  projectName: 'datatable',

  onBrokenLinks: 'throw',

  markdown: {
    mermaid: true,
  },
  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        language: ['en'],
        indexDocs: true,
        indexBlog: false,
        indexPages: true,
        docsRouteBasePath: '/docs',
        highlightSearchTermsOnTargetPage: true,
        searchBarShortcutHint: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: 'docs',
          editUrl: undefined,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/cover.svg',
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'datatable',
      logo: {
        alt: 'datatable',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          type: 'docSidebar',
          sidebarId: 'goSidebar',
          position: 'left',
          label: 'Go',
        },
        {
          type: 'docSidebar',
          sidebarId: 'reactSidebar',
          position: 'left',
          label: 'React',
        },
        {
          href: 'https://pkg.go.dev/github.com/izetmolla/datatable',
          label: 'pkg.go.dev',
          position: 'right',
        },
        {
          href: 'https://github.com/izetmolla/datatable',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Guides',
          items: [
            {label: 'Introduction', to: '/docs/intro'},
            {label: 'Getting started', to: '/docs/getting-started'},
            {label: 'Use cases', to: '/docs/use-cases'},
            {label: 'Architecture', to: '/docs/architecture'},
          ],
        },
        {
          title: 'Go',
          items: [
            {label: 'Quick start', to: '/docs/go/quick-start'},
            {label: 'Columns', to: '/docs/go/columns'},
            {label: 'Filtering', to: '/docs/go/filtering'},
            {label: 'API reference', to: '/docs/go/api-reference'},
          ],
        },
        {
          title: 'React',
          items: [
            {label: 'shadcn CLI', to: '/docs/react/shadcn-cli'},
            {label: 'Quick start', to: '/docs/react/quick-start'},
            {label: 'DataTable', to: '/docs/react/data-table'},
            {label: 'Examples', to: '/docs/react/examples/users-list'},
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'pkg.go.dev',
              href: 'https://pkg.go.dev/github.com/izetmolla/datatable',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/izetmolla/datatable',
            },
            {
              label: 'Author',
              href: 'https://izetmolla.com',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Izet Molla. MIT License.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['go', 'bash', 'json', 'sql', 'typescript', 'jsx'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
