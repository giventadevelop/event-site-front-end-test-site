import { getApiBaseUrl, getTenantId } from '@/lib/env';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { logServerFetchFailure } from '@/lib/logServerFetchFailure';
import { parseApiListResponse } from '@/lib/parseApiListResponse';
import type { EventSponsorsDTO } from '@/types';

const MAX_HOMEPAGE_SPONSORS = 8;

/**
 * Server-only: active sponsors for the homepage first HTML.
 * Fails closed to [] so the home page still renders if the API is down.
 */
export async function fetchHomepageSponsorsServer(): Promise<EventSponsorsDTO[]> {
  try {
    const params = new URLSearchParams({
      'isActive.equals': 'true',
      sort: 'priorityRanking,asc',
      'tenantId.equals': getTenantId(),
      size: String(MAX_HOMEPAGE_SPONSORS),
    });
    const url = `${getApiBaseUrl()}/api/event-sponsors?${params.toString()}`;
    const response = await fetchWithJwtRetry(url, { cache: 'no-store' });
    if (!response.ok) {
      console.warn('[fetchHomepageSponsorsServer] failed:', response.status);
      return [];
    }
    return parseApiListResponse<EventSponsorsDTO>(await response.json()).slice(0, MAX_HOMEPAGE_SPONSORS);
  } catch (error) {
    logServerFetchFailure('fetchHomepageSponsorsServer', error);
    return [];
  }
}
