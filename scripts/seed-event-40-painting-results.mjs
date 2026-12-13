#!/usr/bin/env node
/**
 * Seed Parsippany Onam 2026 Painting Competition results for event 40 (Aug 30).
 * Winner names scraped from the official results poster.
 *
 * Calls the existing Spring REST APIs directly (JWT + X-Tenant-ID via
 * migration-api-lib). Does not change backend contracts.
 * Never POSTs /api/event-details — it only updates competitions/results/blocks
 * on the existing Aug 30 event. It will abort if the target is dated Aug 20.
 *
 * Usage (from repo root, backend must be up):
 *   node scripts/seed-event-40-painting-results.mjs
 *   EVENT_ID=40 REPLACE_EXISTING=true node scripts/seed-event-40-painting-results.mjs
 */
import { existsSync, readFileSync } from 'fs';
import { basename, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { File } from 'node:buffer';
import {
  assertEnv,
  getServiceJwt,
  apiFetch,
  TENANT_ID,
} from './mosc-in-migration/migration-api-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const EVENT_ID = Number(process.env.EVENT_ID || 40);
const REPLACE_EXISTING = process.env.REPLACE_EXISTING !== 'false';
const EXPECTED_START_DATE = '2026-08-30';
const RESULTS_POSTER_PATH = resolve(
  ROOT,
  'public/images/KCNJ/events/parsippany-onam-painting-results-2026.jpg'
);

const GROUPS = [
  {
    key: 'group-a',
    name: 'Group A (Ages 4-6)',
    description: 'Painting competition - Group A, ages 4 to 6 years. Parsippany Onam 2026.',
    divisionLabel: 'Ages 4-6',
    minAge: 4,
    maxAge: 6,
    maxPlacements: 3,
    displayOrder: 1,
    winners: [
      { displayName: 'Sahasra Sanjay', placement: 1, placementLabel: '1st Place', pointsAwarded: 10 },
      { displayName: 'Ayaansh Kukkadapu', placement: 2, placementLabel: '2nd Place', pointsAwarded: 7 },
      { displayName: 'Anvit Hora', placement: 3, placementLabel: '3rd Place', pointsAwarded: 5 },
    ],
  },
  {
    key: 'group-b',
    name: 'Group B (Ages 7-11)',
    description: 'Painting competition - Group B, ages 7 to 11 years. Parsippany Onam 2026.',
    divisionLabel: 'Ages 7-11',
    minAge: 7,
    maxAge: 11,
    maxPlacements: 5,
    displayOrder: 2,
    winners: [
      { displayName: 'Aanya Kukkadapu', placement: 1, placementLabel: '1st Place', pointsAwarded: 10 },
      { displayName: 'Dhwani Mukesh', placement: 2, placementLabel: '2nd Place', pointsAwarded: 7 },
      { displayName: 'Dhruv Mukesh', placement: 3, placementLabel: '3rd Place', pointsAwarded: 5 },
      { displayName: 'Satvik Shyam', placement: 4, placementLabel: 'Special Mention', pointsAwarded: 0 },
      { displayName: 'Lillian Lawrence', placement: 5, placementLabel: 'Special Mention', pointsAwarded: 0 },
    ],
  },
  {
    key: 'group-c',
    name: 'Group C (Ages 12-16)',
    description: 'Painting competition - Group C, ages 12 to 16 years. Parsippany Onam 2026.',
    divisionLabel: 'Ages 12-16',
    minAge: 12,
    maxAge: 16,
    maxPlacements: 3,
    displayOrder: 3,
    winners: [
      { displayName: 'Arnavi Sachidanand', placement: 1, placementLabel: '1st Place', pointsAwarded: 10 },
    ],
  },
];

function extractList(json) {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.content)) return json.content;
  return [];
}

function forEvent(rows, eventId) {
  return (rows || []).filter((row) => {
    const linkedId = row?.eventId ?? row?.event?.id;
    return Number(linkedId) === Number(eventId);
  });
}

function eventStartDate(event) {
  const raw = event?.startDate || event?.start_date || '';
  return String(raw).slice(0, 10);
}

async function findCompetitions(eventId, token) {
  const qs = new URLSearchParams({
    'eventId.equals': String(eventId),
    size: '50',
    sort: 'displayOrder,asc',
  });
  const { res, json, text } = await apiFetch(
    `/api/event-competitions?${qs}`,
    { method: 'GET' },
    token
  );
  if (!res.ok) {
    throw new Error(`List competitions failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return forEvent(extractList(json), eventId);
}

async function createCompetition(event, spec, token) {
  const now = new Date().toISOString();
  const payload = {
    name: spec.name,
    description: spec.description,
    competitionType: 'INDIVIDUAL',
    eligibleAudience: 'YOUTH_ONLY',
    categoryCode: 'ART',
    divisionLabel: spec.divisionLabel,
    feeAmount: 0,
    timeLimitMinutes: 60,
    requiresSoundtrack: false,
    displayOrder: spec.displayOrder,
    isActive: true,
    disciplineCode: 'ART',
    minAge: spec.minAge,
    maxAge: spec.maxAge,
    maxPlacements: spec.maxPlacements,
    requiresTeamName: false,
    tenantId: TENANT_ID,
    event,
    createdAt: now,
    updatedAt: now,
  };
  const { res, json, text } = await apiFetch(
    '/api/event-competitions',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    token
  );
  if (!res.ok) {
    throw new Error(`Create competition "${spec.name}" failed (${res.status}): ${text.slice(0, 600)}`);
  }
  return json;
}

async function findResults(eventId, token) {
  const qs = new URLSearchParams({ 'eventId.equals': String(eventId), size: '100' });
  const { res, json, text } = await apiFetch(
    `/api/event-competition-results?${qs}`,
    { method: 'GET' },
    token
  );
  if (!res.ok) {
    throw new Error(`List results failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return forEvent(extractList(json), eventId);
}

async function deleteResult(resultId, token) {
  const { res, text } = await apiFetch(
    `/api/event-competition-results/${resultId}`,
    { method: 'DELETE' },
    token
  );
  if (!res.ok) {
    throw new Error(`Delete result ${resultId} failed (${res.status}): ${text.slice(0, 400)}`);
  }
}

async function deleteCompetition(competitionId, token) {
  const { res, text } = await apiFetch(
    `/api/event-competitions/${competitionId}`,
    { method: 'DELETE' },
    token
  );
  if (!res.ok) {
    throw new Error(`Delete competition ${competitionId} failed (${res.status}): ${text.slice(0, 400)}`);
  }
}

async function findContentBlocks(eventId, token) {
  const qs = new URLSearchParams({ 'eventId.equals': String(eventId), size: '50' });
  const { res, json, text } = await apiFetch(
    `/api/event-competition-content-blocks?${qs}`,
    { method: 'GET' },
    token
  );
  if (!res.ok) {
    throw new Error(`List content blocks failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return forEvent(extractList(json), eventId);
}

async function deleteContentBlock(blockId, token) {
  const { res, text } = await apiFetch(
    `/api/event-competition-content-blocks/${blockId}`,
    { method: 'DELETE' },
    token
  );
  if (!res.ok) {
    throw new Error(`Delete content block ${blockId} failed (${res.status}): ${text.slice(0, 400)}`);
  }
}

async function createPodiumBlock(event, token) {
  const now = new Date().toISOString();
  const bodyMarkdown = JSON.stringify(
    GROUPS.flatMap((group) =>
      group.winners.map((winner) => ({
        displayName: winner.displayName,
        placement: winner.placement,
        placementLabel: winner.placementLabel,
        competition: { name: group.name },
      }))
    )
  );
  const { res, json, text } = await apiFetch(
    '/api/event-competition-content-blocks',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        blockType: 'RESULTS_PODIUM',
        title: 'Official placements',
        bodyMarkdown,
        sortOrder: 1,
        tenantId: TENANT_ID,
        event,
        createdAt: now,
        updatedAt: now,
      }),
    },
    token
  );
  if (!res.ok) {
    throw new Error(`Create RESULTS_PODIUM block failed (${res.status}): ${text.slice(0, 600)}`);
  }
  return json;
}

async function createResult(event, competition, spec, token) {
  const now = new Date().toISOString();
  const payload = {
    displayName: spec.displayName,
    placement: spec.placement,
    placementLabel: spec.placementLabel,
    prizeTitle: spec.placementLabel,
    prizeDetails: '',
    pointsAwarded: spec.pointsAwarded,
    winnerPhotoUrl: '',
    notes: 'Parsippany Onam 2026 Painting Competition Results - Kerala Center of New Jersey',
    isPublished: true,
    publishedAt: now,
    tenantId: TENANT_ID,
    event,
    competition,
    createdAt: now,
    updatedAt: now,
  };
  const { res, json, text } = await apiFetch(
    '/api/event-competition-results',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    token
  );
  if (!res.ok) {
    throw new Error(`Create result "${spec.displayName}" failed (${res.status}): ${text.slice(0, 600)}`);
  }
  return json;
}

async function ensureSettings(eventId, token) {
  const qs = new URLSearchParams({ 'eventId.equals': String(eventId), size: '5' });
  const { res, json, text } = await apiFetch(
    `/api/event-competition-settings?${qs}`,
    { method: 'GET' },
    token
  );
  if (!res.ok) {
    console.warn(`Settings list skipped (${res.status}): ${text.slice(0, 300)}`);
    return;
  }
  const existing = forEvent(extractList(json), eventId)[0];
  if (existing?.id) {
    console.log(`Reusing competition settings id=${existing.id}`);
    return;
  }
  const now = new Date().toISOString();
  const { res: createRes, json: created, text: createText } = await apiFetch(
    '/api/event-competition-settings',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        audienceMode: 'MIXED',
        registrationMode: 'MIXED',
        registrationOpen: false,
        allowTicketSales: false,
        pointsFirst: 10,
        pointsSecond: 7,
        pointsThird: 5,
        pointsFourth: 0,
        defaultMaxPlacements: 3,
        championEnabled: false,
        championExcludeGroupPoints: false,
        resultsDisplayMode: 'FULL_NAME',
        eligibilityText: 'Youth painting competition. Age groups: 4-6, 7-11, and 12-16.',
        tenantId: TENANT_ID,
        event: { id: eventId },
        createdAt: now,
        updatedAt: now,
      }),
    },
    token
  );
  if (!createRes.ok) {
    console.warn(`Settings create skipped (${createRes.status}): ${createText.slice(0, 300)}`);
    return;
  }
  console.log(`Created competition settings id=${created.id}`);
}

async function uploadResultsPoster(eventId, token) {
  if (!existsSync(RESULTS_POSTER_PATH)) {
    console.warn(`Results poster not found at ${RESULTS_POSTER_PATH}; skipping upload.`);
    return;
  }
  const buf = readFileSync(RESULTS_POSTER_PATH);
  const formData = new FormData();
  formData.append(
    'file',
    new File([buf], basename(RESULTS_POSTER_PATH), { type: 'image/jpeg' })
  );
  const params = new URLSearchParams({
    eventId: String(eventId),
    eventFlyer: 'false',
    isEventManagementOfficialDocument: 'false',
    isHeroImage: 'false',
    isActiveHeroImage: 'false',
    isHomePageHeroImage: 'false',
    isFeaturedEventImage: 'false',
    isFeaturedImage: 'false',
    isPublic: 'true',
    title: 'Parsippany Onam 2026 Painting Competition Results',
    description: 'Official results poster — Group A (4-6), Group B (7-11), Group C (12-16)',
    tenantId: TENANT_ID,
    displayOrder: '1',
  });
  const { res, text } = await apiFetch(
    `/api/event-medias/upload?${params.toString()}`,
    { method: 'POST', body: formData },
    token
  );
  if (!res.ok) {
    console.warn(`Results poster upload failed (${res.status}): ${text.slice(0, 400)}`);
    return;
  }
  console.log('Uploaded results poster to event media.');
}

async function main() {
  assertEnv();
  const token = await getServiceJwt();

  const { res, json: event, text } = await apiFetch(
    `/api/event-details/${EVENT_ID}`,
    { method: 'GET' },
    token
  );
  if (!res.ok || !event?.id) {
    throw new Error(`Event ${EVENT_ID} not found (${res.status}): ${text.slice(0, 400)}`);
  }
  const startDate = eventStartDate(event);
  console.log(
    `Event id=${event.id} "${event.title}" startDate=${startDate} tenant=${event.tenantId}`
  );
  if (Number(event.id) !== EVENT_ID) {
    throw new Error(`Refusing to seed: GET returned id=${event.id}, expected ${EVENT_ID}.`);
  }
  if (event.tenantId && TENANT_ID && event.tenantId !== TENANT_ID) {
    throw new Error(
      `Refusing to seed: event tenant ${event.tenantId} does not match ${TENANT_ID}.`
    );
  }
  if (startDate === '2026-08-20') {
    throw new Error(
      `Refusing to seed event ${EVENT_ID}: startDate is 2026-08-20. Results belong on the Aug 30 event only.`
    );
  }
  if (startDate !== EXPECTED_START_DATE) {
    throw new Error(
      `Refusing to seed event ${EVENT_ID}: startDate is ${startDate || '(empty)'}, expected ${EXPECTED_START_DATE}. This script never creates event-details rows.`
    );
  }

  await ensureSettings(EVENT_ID, token);

  const existingResults = await findResults(EVENT_ID, token);
  const existingComps = await findCompetitions(EVENT_ID, token);
  const existingBlocks = await findContentBlocks(EVENT_ID, token);
  if (!REPLACE_EXISTING && (existingResults.length > 0 || existingComps.length > 0)) {
    console.log(
      `Event already has ${existingComps.length} competition(s) and ${existingResults.length} result(s); set REPLACE_EXISTING=true to drop and reinsert.`
    );
    return;
  }

  for (const row of existingResults) {
    if (row.id) {
      await deleteResult(row.id, token);
      console.log(`Deleted result id=${row.id} (${row.displayName})`);
    }
  }
  for (const row of existingComps) {
    if (row.id) {
      await deleteCompetition(row.id, token);
      console.log(`Deleted competition id=${row.id} "${row.name}"`);
    }
  }
  for (const row of existingBlocks) {
    if (row.id) {
      await deleteContentBlock(row.id, token);
      console.log(`Deleted content block id=${row.id} (${row.blockType})`);
    }
  }

  for (const group of GROUPS) {
    const row = await createCompetition(event, group, token);
    group.competition = row;
    group.competitionId = row.id;
    console.log(`Created competition id=${row.id} "${group.name}"`);
  }

  let createdCount = 0;
  for (const group of GROUPS) {
    for (const winner of group.winners) {
      const created = await createResult(event, { ...group.competition, event }, winner, token);
      createdCount += 1;
      console.log(
        `Created result id=${created.id} [${group.name}] ${winner.placementLabel} - ${winner.displayName}`
      );
    }
  }

  const podium = await createPodiumBlock(event, token);
  console.log(`Created RESULTS_PODIUM content block id=${podium.id}`);

  await uploadResultsPoster(EVENT_ID, token);
  console.log(`Done. ${createdCount} published results seeded for event ${EVENT_ID}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
