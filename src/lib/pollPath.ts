/**
 * Readable poll links: /polls/<slug> instead of /polls/<id> when a slug is set.
 * Numeric params remain poll ids so old /polls/6 links keep working.
 */

export interface PollLinkTarget {
  id?: number | string | null;
  slug?: string | null;
}

/** True when a /polls/[id] route param is a numeric poll id rather than a slug. */
export function isPollIdParam(value: string | null | undefined): boolean {
  return !!value && /^\d+$/.test(value);
}

/** Public path of a poll detail page, preferring the readable slug for share/copy links. */
export function pollPath(poll: PollLinkTarget | null | undefined): string {
  if (!poll) return '/polls';
  const slug = typeof poll.slug === 'string' ? poll.slug.trim() : '';
  if (slug) return `/polls/${encodeURIComponent(slug)}`;
  if (poll.id != null && String(poll.id) !== '') return `/polls/${poll.id}`;
  return '/polls';
}
