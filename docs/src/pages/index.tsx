import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import Heading from '@theme/Heading';

import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--dt', styles.heroBanner)}>
      <div className={clsx('container', styles.heroInner)}>
        <p className={styles.brand}>datatable</p>
        <Heading as="h1" className={styles.heroTitle}>
          {siteConfig.tagline}
        </Heading>
        <p className={styles.heroSubtitle}>
          One column schema drives Go SQL generation and the React table UI.
          Parse TanStack-style query params, apply operators, and ship
          production list pages end to end.
        </p>
        <div className={styles.buttons}>
          <Link className="button button--primary button--lg" to="/docs/intro">
            Read the docs
          </Link>
          <Link
            className={clsx('button button--outline button--lg', styles.ghostBtn)}
            to="/docs/react/shadcn-cli">
            shadcn CLI
          </Link>
          <Link
            className={clsx('button button--outline button--lg', styles.ghostBtn)}
            to="/docs/use-cases">
            Use cases
          </Link>
          <Link
            className={clsx('button button--outline button--lg', styles.ghostBtn)}
            to="/docs/getting-started">
            Get started
          </Link>
        </div>
        <div className={styles.coverWrap}>
          <img
            src="/img/cover.svg"
            alt="datatable — server-side tables for Go and React"
            className={styles.cover}
          />
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="Server-side tables for Go + React"
      description="TanStack-aligned datatable for Go backends and React frontends — columns, filters, sorting, pagination, and full-stack examples.">
      <HomepageHeader />
      <main>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}
