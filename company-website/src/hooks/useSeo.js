import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { seoFor } from '../content/seo';
import { SITE_URL } from '../content/site';

const set = (selector, attribute, value) => document.querySelector(selector)?.setAttribute(attribute, value);

/** Gives the current page its own title, description and main address. */
export default function useSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { path, title, description } = seoFor(pathname);
    document.title = title;
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', title);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:url"]', 'content', SITE_URL + path);
    set('link[rel="canonical"]', 'href', SITE_URL + path);
  }, [pathname]);
}
