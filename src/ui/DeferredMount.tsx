import { Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

/** Mount below-the-fold feature sections shortly before they enter the viewport. */
export default function DeferredMount({ children, minHeight = '18rem' }: { children: ReactNode; minHeight?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    if (!('IntersectionObserver' in window)) { setReady(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReady(true); observer.disconnect(); }
    }, { rootMargin: '900px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={host}>{ready ? <Suspense fallback={<div className="deferred-placeholder" aria-hidden="true" style={{ minHeight }} />} >{children}</Suspense> : <div className="deferred-placeholder" aria-hidden="true" style={{ minHeight }} />}</div>;
}
