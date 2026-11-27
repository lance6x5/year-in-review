import { useEffect, useState } from 'react';

/** Current hash route, e.g. "#/make" -> "/make". */
export function useHashRoute() {
  const read = () => (typeof location !== 'undefined' ? location.hash.replace(/^#/, '') || '/' : '/');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onHash = () => setRoute(read());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}

export function navigate(path) {
  if (location.hash !== `#${path}`) location.hash = path;
}

/** Replace the current hash without adding a history entry. */
export function replaceRoute(path) {
  history.replaceState(null, '', `#${path}`);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const get = () => typeof matchMedia !== 'undefined' && matchMedia(query).matches;
  const [reduced, setReduced] = useState(get);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return undefined;
    const mq = matchMedia(query);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

/** Run `fn` after `value` has been stable for `ms`. */
export function useDebouncedEffect(fn, deps, ms = 400) {
  useEffect(() => {
    const t = setTimeout(fn, ms);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
