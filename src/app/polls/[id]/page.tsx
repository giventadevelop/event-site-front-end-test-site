import { auth } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import { PollDetailsPage } from './PollDetailsPage';
import {
  fetchEventPollServer,
  fetchEventPollBySlugServer,
  fetchEventPollOptionsServer,
} from '@/app/polls/ApiServerActions';
import { fetchUserProfileServer } from '@/app/profile/ApiServerActions';
import { isPollIdParam } from '@/lib/pollPath';
import type { EventPollDTO, EventPollOptionDTO } from '@/types';
import PollsPageBackground from '../PollsPageBackground';

interface PollPageProps {
  params: {
    id: string;
  };
}

export default async function PollPage({ params }: PollPageProps) {
  // Await params if it's a promise (Next.js 15+)
  const resolvedParams = typeof params.then === 'function' ? await params : params;

  const { userId } = await auth();

  // Get user profile if logged in
  let userProfile = null;
  if (userId) {
    try {
      userProfile = await fetchUserProfileServer(userId);
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  }

  // Fetch poll data — support numeric id or slug (shareable name)
  let poll: EventPollDTO | null = null;
  let options: EventPollOptionDTO[] = [];

  try {
    const param = decodeURIComponent(resolvedParams.id || '').trim();
    if (!param) {
      notFound();
    }

    if (isPollIdParam(param)) {
      poll = await fetchEventPollServer(parseInt(param, 10));
    } else {
      poll = await fetchEventPollBySlugServer(param);
    }

    if (!poll?.id) {
      notFound();
    }

    options = await fetchEventPollOptionsServer({
      'pollId.equals': poll.id,
      'isActive.equals': true,
    });
  } catch (error) {
    console.error('Error fetching poll data:', error);
    notFound();
  }

  return (
    <>
      <PollsPageBackground />
      <PollDetailsPage
        poll={poll}
        options={options}
        userId={userProfile?.id}
      />
    </>
  );
}



