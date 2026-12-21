/**
 * Page addresses as they are sent to analytics: without query parameters
 * that can carry a one-time secret, such as the token in an email
 * verification link (helvetra/frontend#132).
 */

const SENSITIVE_PARAM = /token|code|key|secret|password|session|reset/i

/** Return the absolute page URL for analytics, with secrets and the fragment removed. */
export function analyticsUrl(href: string, origin: string): string {
  const url = new URL(href, origin)
  for (const name of [...url.searchParams.keys()]) {
    if (SENSITIVE_PARAM.test(name)) url.searchParams.delete(name)
  }
  url.hash = ''
  return url.toString()
}
