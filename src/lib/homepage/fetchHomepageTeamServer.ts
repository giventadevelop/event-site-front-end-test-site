import { getApiBaseUrl, getTenantId } from '@/lib/env';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { logServerFetchFailure } from '@/lib/logServerFetchFailure';
import { parseExecutiveCommitteeTeamMembersResponse } from '@/lib/parseExecutiveCommitteeTeamMembersResponse';
import type { ExecutiveCommitteeTeamMemberDTO } from '@/types';

const MAX_HOMEPAGE_TEAM = 6;

/**
 * Server-only: active executive committee members for the homepage first HTML.
 * Fails closed to [] so the home page still renders if the API is down.
 */
export async function fetchHomepageTeamServer(): Promise<ExecutiveCommitteeTeamMemberDTO[]> {
  try {
    const params = new URLSearchParams({
      'isActive.equals': 'true',
      sort: 'priorityOrder,asc',
      'tenantId.equals': getTenantId(),
      size: String(MAX_HOMEPAGE_TEAM),
    });
    const url = `${getApiBaseUrl()}/api/executive-committee-team-members?${params.toString()}`;
    const response = await fetchWithJwtRetry(url, { cache: 'no-store' });
    if (!response.ok) {
      console.warn('[fetchHomepageTeamServer] failed:', response.status);
      return [];
    }
    return parseExecutiveCommitteeTeamMembersResponse(await response.json()).slice(0, MAX_HOMEPAGE_TEAM);
  } catch (error) {
    logServerFetchFailure('fetchHomepageTeamServer', error);
    return [];
  }
}
