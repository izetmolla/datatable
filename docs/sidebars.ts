import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'intro',
    'getting-started',
    'architecture',
    'use-cases',
    {
      type: 'category',
      label: 'Integration',
      collapsed: false,
      items: [
        'integration/end-to-end',
        'integration/query-contract',
        'integration/operators',
      ],
    },
  ],
  goSidebar: [
    {
      type: 'category',
      label: 'Go backend',
      collapsed: false,
      items: [
        'go/installation',
        'go/quick-start',
        'go/columns',
        'go/query-parsing',
        'go/filtering',
        'go/sorting',
        'go/pagination',
        'go/postgresql',
        'go/fiber-adapter',
        'go/api-reference',
        {
          type: 'category',
          label: 'Examples',
          items: [
            'go/examples/gorm-list',
            'go/examples/raw-sql',
            'go/examples/nested-filters',
            'go/examples/json-columns',
            'go/examples/async-options',
            'go/examples/computed-columns',
            'go/examples/manual-where',
            'go/examples/page-size-all',
            'go/examples/proxy-api',
          ],
        },
      ],
    },
  ],
  reactSidebar: [
    {
      type: 'category',
      label: 'React frontend',
      collapsed: false,
      items: [
        'react/installation',
        'react/shadcn-cli',
        'react/quick-start',
        'react/data-table',
        'react/columns',
        'react/server-mode',
        'react/client-mode',
        'react/filtering',
        'react/advanced-filters',
        'react/sorting-pagination',
        'react/cell-editing',
        'react/row-selection',
        'react/hooks',
        {
          type: 'category',
          label: 'Examples',
          items: [
            'react/examples/users-list',
            'react/examples/custom-cells',
            'react/examples/custom-item-layout',
            'react/examples/filter-mode-locks',
            'react/examples/pagination-config',
            'react/examples/action-bar',
            'react/examples/export-selected',
            'react/examples/dialog-table',
            'react/examples/manual-columns',
            'react/examples/dependent-filters',
            'react/examples/list-all-rows',
            'react/examples/optimistic-edit',
            'react/examples/stats-and-table',
            {
              type: 'category',
              label: 'Client-side',
              items: [
                'react/examples/client-table',
                'react/examples/client-picker',
                'react/examples/client-selection',
                'react/examples/client-hybrid-columns',
                'react/examples/client-editable',
                'react/examples/client-lookup',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export default sidebars;
