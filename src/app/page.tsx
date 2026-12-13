import type { Metadata } from 'next';
import HomePageClient from './HomePageClient';
import { fetchFeaturedEventsForHomepageServer } from '@/lib/homepage/fetchFeaturedEventsServer';
import { fetchLiveEventsForHomepageServer } from '@/lib/homepage/fetchLiveEventsServer';
import { fetchHomepageSponsorsServer } from '@/lib/homepage/fetchHomepageSponsorsServer';
import { fetchHomepageTeamServer } from '@/lib/homepage/fetchHomepageTeamServer';

export const metadata: Metadata = {
  title: 'Home',
  description: 'Upcoming events, tickets, membership, and community updates.',
  keywords: ['home', 'events', 'tickets', 'membership', 'KCNJ'],
};

export default async function HomePage() {
  const [initialFeaturedEvents, initialLiveEvents, initialTeam, initialSponsors] = await Promise.all([
    fetchFeaturedEventsForHomepageServer(),
    fetchLiveEventsForHomepageServer(),
    fetchHomepageTeamServer(),
    fetchHomepageSponsorsServer(),
  ]);
  return (
    <HomePageClient
      initialFeaturedEvents={initialFeaturedEvents}
      initialLiveEvents={initialLiveEvents}
      initialTeam={initialTeam}
      initialSponsors={initialSponsors}
    />
  );
}
