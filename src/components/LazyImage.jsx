import React, { useEffect, useRef, useState } from 'react';
import './LoadingUI.css';
export default function LazyImage({
  src,
  alt,
  loading = 'lazy',
  ...props
}) {
  const ref = useRef(null);
  const [state, setState] = useState('loading');
  useEffect(() => {
    setState(ref.current?.complete && ref.current.naturalWidth > 0 ? 'loaded' : 'loading');
  }, [src]);
  return <span className={`image-shell image-${state}`}>
    {state === 'error' ? <span className="image-fallback" role="img" aria-label={`${alt} — image unavailable`}>Portrait unavailable</span> : <>
      <img {...props} ref={ref} src={src} alt={alt} loading={loading} decoding="async" onLoad={() => setState('loaded')} onError={() => setState('error')} />
      {state === 'loading' && <span className="image-placeholder" aria-hidden="true" />}
    </>}
  </span>;
}
