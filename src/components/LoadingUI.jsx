import React, { useSyncExternalStore } from 'react';
import { getPendingRequests, subscribeLoading } from '../services/loadingStore';
import './LoadingUI.css';
export function SiteLoader() {
  const pending = useSyncExternalStore(subscribeLoading, getPendingRequests, () => 0);
  return pending > 0 ? <div className="site-loading" role="status"><span className="loading-sr">Loading website content…</span><span className="site-loading-line" aria-hidden="true" /></div> : null;
}
export function SkeletonList({
  count = 3,
  label = 'Loading content',
  variant = 'cards'
}) {
  return <div className={`skeleton-list skeleton-${variant}`} role="status" aria-label={label}>
    <span className="loading-sr">{label}</span>
    {Array.from({
      length: count
    }, (_, index) => <div className="skeleton-item" key={index} aria-hidden="true">
      <div className="skeleton-identity"><span className="skeleton-block skeleton-avatar" /><span className="skeleton-heading"><span className="skeleton-block skeleton-title" /><span className="skeleton-block skeleton-short" /></span></div>
      <span className="skeleton-block" /><span className="skeleton-block" /><span className="skeleton-block skeleton-short" />
    </div>)}
  </div>;
}
export function PageLoader() {
  return <section className="container section page-loading" aria-busy="true"><span className="eyebrow">DK Associated / Chambers</span><h1>Preparing your page.</h1><SkeletonList label="Loading page" /></section>;
}
export class PageLoadBoundary extends React.Component {
  state = {
    failed: false
  };
  static getDerivedStateFromError() {
    return {
      failed: true
    };
  }
  render() {
    if (this.state.failed) return <section className="container section" role="alert"><h1>This page could not load.</h1><p>Please check your connection and reload the website.</p><button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload website</button></section>;
    return this.props.children;
  }
}
