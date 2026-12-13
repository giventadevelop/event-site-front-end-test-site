#!/usr/bin/env node
/**
 * Seed Parsippany Onam 2026 Painting Competition results for event id=37.
 * Data scraped from the official results poster (vision/OCR).
 *
 * Usage:
 *   node scripts/seed-event-37-painting-results.mjs
 *   EVENT_ID=37 node scripts/seed-event-37-painting-results.mjs
 *   REPLACE_EXISTING=true node scripts/seed-event-37-painting-results.mjs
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
const EVENT_ID = Number(process.env.EVENT_ID || 37);
const REPLACE_EXISTING = process.env.REPLACE_EXISTING !== 'false';
const RESULTS_POSTER_PATH = resolve(
  ROOT,
  'public/images/KCNJ/events/parsippany-onam-painting-results-2026.png'
);

/** Scraped from painting_event_results poster — Parsippany Onam 2026 Painting Competition */
const SCRAPED_RESULTS = [
  // Group A · Ages 4–6 → competition "Primary section" (id 4)
  {
    competitionId: 4,
    competitionName: 'Primary section',
    displayName: 'Sahasra Sanjay',
    placement: 1,
    placementLabel: '1st Place',
    pointsAwarded: 10,
  },
  {
    competitionId: 4,
    competitionName: 'Primary section',
    displayName: 'Ayaansh Kukkadapu',
    placement: 2,
    placementLabel: '2nd Place',
    pointsAwarded: 7,
  },
  {
    competitionId: 4,
    competitionName: 'Primary section',
    displayName: 'Anvit Hora',
    placement: 3,
    placementLabel: '3rd Place',
    pointsAwarded: 5,
  },
  // Group B · Ages 7–11 → competition "Secondary Section" (id 5)
  {
    competitionId: 5,
    competitionName: 'Secondary Section',
    displayName: 'Aanya Kukkadapu',
    placement: 1,
    placementLabel: '1st Place',
    pointsAwarded: 10,
  },
  {
    competitionId: 5,
    competitionName: 'Secondary Section',
    displayName: 'Dhwani Mukesh',
    placement: 2,
    placementLabel: '2nd Place',
    pointsAwarded: 7,
  },
  {
    competitionId: 5,
    competitionName: 'Secondary Section',
    displayName: 'Dhruv Mukesh',
    placement: 3,
    placementLabel: '3rd Place',
    pointsAwarded: 5,
  },
  {
    competitionId: 5,
    competitionName: 'Secondary Section',
    displayName: 'Satvik Shyam',
    placement: null,
    placementLabel: 'Special Mention',
    pointsAwarded: 0,
  },
  {
    competitionId: 5,
    competitionName: 'Secondary Section',
    displayName: 'Lillian Lawrence',
    placement: null,
    placementLabel: 'Special Mention',
    pointsAwarded: 0,
  },
  // Group C · Ages 12–16 → competition "Higher Section" (id 6)
  {
    competitionId: 6,
    competitionName: 'Higher Section',
    displayName: 'Arnavi Sachidanand',
    placement: 1,
    placementLabel: '1st Place',
    pointsAwarded: 10,
  },
];

function extractList(json) {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.content)) return json.content;
  return [];
}

async function findResults(eventId, token) {
  const qs = new URLSearchParams({ 'eventId.equals': String(eventId), size: '100' });
  const { json } = await apiFetch(`/api/event-competition-results?${qs}`, { method: 'GET' }, token);
  return extractList(json);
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

async function ensureCompetitionReady(competitionId, token) {
  if (competitionId !== 6) return;
  const now = new Date().toISOString();
  const { res, text } = await apiFetch(
    `/api/event-competitions/${competitionId}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/merge-patch+json' },
      body: JSON.stringify({
        id: competitionId,
        maxPlacements: 3,
        minAge: 12,
        maxAge: 16,
        updatedAt: now,
      }),
    },
    token
  );
  if (!res.ok) {
    throw new Error(`Patch competition ${competitionId} failed (${res.status}): ${text.slice(0, 400)}`);
  }
  console.log(`Updated competition ${competitionId} (Group C): maxPlacements=3, ages 12–16`);
}

async function createResult(eventId, spec, token) {
  const now = new Date().toISOString();
  const payload = {
    displayName: spec.displayName,
    placement: spec.placement,
    placementLabel: spec.placementLabel,
    prizeTitle: spec.prizeTitle || '',
    prizeDetails: spec.prizeDetails || '',
    pointsAwarded: spec.pointsAwarded,
    winnerPhotoUrl: '',
    notes: spec.notes || '',
    isPublished: true,
    publishedAt: now,
    tenantId: TENANT_ID,
    event: { id: eventId },
    competition: { id: spec.competitionId },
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

async function findContentBlocks(eventId, token) {
  const qs = new URLSearchParams({ 'eventId.equals': String(eventId), size: '20' });
  const { json } = await apiFetch(`/api/event-competition-content-blocks?${qs}`, { method: 'GET' }, token);
  return extractList(json);
}

async function upsertResultsPodiumBlock(eventId, token) {
  const podium = SCRAPED_RESULTS.map((w) => ({
    displayName: w.displayName,
    placement: w.placement,
    placementLabel: w.placementLabel,
    prizeTitle: w.prizeTitle || '',
    prizeDetails: w.prizeDetails || '',
    pointsAwarded: w.pointsAwarded,
    notes: w.notes || '',
    isPublished: true,
    competition: { name: w.competitionName },
  }));

  const blocks = await findContentBlocks(eventId, token);
  const existing = blocks.find((b) => (b.blockType || '').toUpperCase() === 'RESULTS_PODIUM');
  const now = new Date().toISOString();
  const bodyMarkdown = JSON.stringify(podium);

  if (existing?.id) {
    const { res, text } = await apiFetch(
      `/api/event-competition-content-blocks/${existing.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify({
          id: existing.id,
          bodyMarkdown,
          title: 'Official placements',
          updatedAt: now,
        }),
      },
      token
    );
    if (!res.ok) {
      console.warn(`RESULTS_PODIUM patch skipped (${res.status}): ${text.slice(0, 300)}`);
      return;
    }
    console.log(`Updated RESULTS_PODIUM block id=${existing.id}`);
    return;
  }

  const { res, json, text } = await apiFetch(
    '/api/event-competition-content-blocks',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        blockType: 'RESULTS_PODIUM',
        title: 'Official placements',
        bodyMarkdown,
        sortOrder: 0,
        tenantId: TENANT_ID,
        event: { id: eventId },
        createdAt: now,
        updatedAt: now,
      }),
    },
    token
  );
  if (!res.ok) {
    console.warn(`RESULTS_PODIUM create skipped (${res.status}): ${text.slice(0, 300)}`);
    return;
  }
  console.log(`Created RESULTS_PODIUM block id=${json.id}`);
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
    new File([buf], basename(RESULTS_POSTER_PATH), { type: 'image/png' })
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
    description: 'Official results poster — Group A (4–6), Group B (7–11), Group C (12–16)',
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

  const { res, json: event } = await apiFetch(`/api/event-details/${EVENT_ID}`, { method: 'GET' }, token);
  if (!res.ok || !event?.id) {
    throw new Error(`Event ${EVENT_ID} not found (${res.status})`);
  }
  console.log(`Event id=${event.id} "${event.title}" (tenant ${event.tenantId})`);

  const existing = await findResults(EVENT_ID, token);
  if (existing.length > 0) {
    if (!REPLACE_EXISTING) {
      console.log(`Event already has ${existing.length} result(s); set REPLACE_EXISTING=true to replace.`);
      return;
    }
    for (const row of existing) {
      if (row.id) {
        await deleteResult(row.id, token);
        console.log(`Deleted old result id=${row.id} (${row.displayName})`);
      }
    }
  }

  const competitionIds = [...new Set(SCRAPED_RESULTS.map((r) => r.competitionId))];
  for (const competitionId of competitionIds) {
    await ensureCompetitionReady(competitionId, token);
  }

  for (const spec of SCRAPED_RESULTS) {
    const created = await createResult(EVENT_ID, spec, token);
    console.log(
      `Created result id=${created.id} [${spec.competitionName}] ${spec.placementLabel} — ${spec.displayName}`
    );
  }

  await upsertResultsPodiumBlock(EVENT_ID, token);
  await uploadResultsPoster(EVENT_ID, token);

  console.log(`Done. ${SCRAPED_RESULTS.length} results seeded for event ${EVENT_ID}.`);
  console.log(`Admin: http://localhost:3004/admin/events/${EVENT_ID}/competitions/results`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
