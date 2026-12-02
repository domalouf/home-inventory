import { router, type Href } from 'expo-router';

/**
 * Goes back if there's somewhere to go back to. On the web a person can open a
 * screen directly from a link, with no history, so fall back to a route.
 */
export function goBackOr(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
