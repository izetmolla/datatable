import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  description: ReactNode;
  to: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Go column schema',
    to: '/docs/go/columns',
    description: (
      <>
        Define columns once. The same slice validates query params, maps SQL,
        and powers the React columns endpoint.
      </>
    ),
  },
  {
    title: 'TanStack query contract',
    to: '/docs/integration/query-contract',
    description: (
      <>
        Pagination, multi-sort, simple filters, and nested advanced filter
        groups — parsed from URL params into typed <code>TableQuery</code>.
      </>
    ),
  },
  {
    title: 'PostgreSQL adapters',
    to: '/docs/go/postgresql',
    description: (
      <>
        Use <code>postgresql.Find</code> for GORM models or{' '}
        <code>FindRaw</code> for computed SELECTs, joins, and dynamic maps.
      </>
    ),
  },
  {
    title: 'React DataTable',
    to: '/docs/react/data-table',
    description: (
      <>
        Server or client mode, URL-synced state via nuqs, advanced filters,
        editable cells, row selection, and action bars.
      </>
    ),
  },
  {
    title: 'Operators & variants',
    to: '/docs/integration/operators',
    description: (
      <>
        Shared operators (<code>iLike</code>, <code>inArray</code>, date ranges,
        empty checks) and filter variants across Go and TypeScript.
      </>
    ),
  },
  {
    title: 'Full-stack recipes',
    to: '/docs/integration/end-to-end',
    description: (
      <>
        Wire columns + list APIs to a production Users table with async options,
        JSON roles, and custom cell renderers.
      </>
    ),
  },
];

function Feature({title, description, to}: FeatureItem) {
  return (
    <div className={clsx('col col--4', styles.featureCol)}>
      <Link to={to} className={styles.featureCard}>
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
        <span className={styles.featureLink}>Open guide →</span>
      </Link>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className={styles.sectionIntro}>
          <Heading as="h2">Built for production list pages</Heading>
          <p>
            From Fiber handlers to React Query — documentation for both sides of
            the stack, with copy-paste examples.
          </p>
        </div>
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
