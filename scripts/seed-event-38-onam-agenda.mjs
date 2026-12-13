#!/usr/bin/env node
/**
 * Seed Parsippany ONAM 2026 (event 38) day-agenda from the Onam schedule flyer.
 *
 * Uses existing JWT helpers (scripts/mosc-in-migration/migration-api-lib.mjs)
 * and the same multipart upload pattern as scripts/seed-kcnj-event-from-flyer.mjs.
 *
 * Usage (from repo root):
 *   node scripts/seed-event-38-onam-agenda.mjs
 */
import { existsSync, mkdirSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { File } from 'node:buffer';
import sharp from 'sharp';
import {
  assertEnv,
  getServiceJwt,
  apiFetch,
  API_BASE_URL,
  TENANT_ID,
} from './mosc-in-migration/migration-api-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const EVENT_ID = Number(process.env.EVENT_ID || 38);
const SCHEDULE_DATE = '2026-09-05';

const FLYER_PATH =
  process.env.IMAGE_PATH ||
  'C:/Users/gain/.cursor/projects/f-project-workspace-kcnj-prod/assets/c__Users_gain_AppData_Roaming_Cursor_User_workspaceStorage_46b2049f314c99695468500f0cee229a_images_onam_schedule_agenda-692eae3f-6eec-458b-afb2-2f21c21cbe5e.jpg';

const CROP_DIR = join(ROOT, 'tmp', 'onam-agenda-crops');

const ITEMS = [
  { sortOrder: 0, startTime: '8:00 AM', endTime: '10:00 AM', title: 'POOKKALAM', description: 'Floral carpet' },
  { sortOrder: 1, startTime: '11:15 AM', endTime: '1:30 PM', title: 'ONAM SADYA', description: 'TRADITIONAL ONAM FEAST' },
  { sortOrder: 2, startTime: '12:30 PM', endTime: '1:30 PM', title: 'CULTURAL EVENTS', description: 'SONGS, DANCE, MUSIC & MORE' },
  { sortOrder: 3, startTime: '1:15 PM', endTime: '1:45 PM', title: 'GHOSHYATHRA', description: 'GRAND PROCESSION' },
  { sortOrder: 4, startTime: '1:45 PM', endTime: null, title: 'INAUGURATION', description: 'LAMP LIGHTING & CEREMONY' },
  { sortOrder: 5, startTime: '2:00 PM', endTime: '4:00 PM', title: 'CULTURAL EVENTS CONTINUE', description: 'DANCE, MUSIC AND MORE' },
  {
    sortOrder: 6,
    startTime: '4:00 PM',
    endTime: '5:00 PM',
    title: 'KALASAKKOTTU',
    description: 'FEATURING DANCE FITNESS EXPERT ROSHNI CIJO & BAND DRAVIDIAN',
  },
  { sortOrder: 7, startTime: '5:00 PM', endTime: '6:00 PM', title: 'VADAM VALI', description: 'TUG OF WAR COMPETITION' },
];

function parseList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.content)) return data.content;
  if (data && typeof data === 'object') return [data];
  return [];
}

function extractMedia(result) {
  const obj = Array.isArray(result?.data) ? result.data[0] : result;
  if (!obj || typeof obj !== 'object') return { id: null, url: null };
  return {
    id: obj.id ?? null,
    url: obj.fileUrl || obj.preSignedUrl || obj.url || null,
  };
}

async function cropThumbnails() {
  if (!existsSync(FLYER_PATH)) {
    throw new Error(`Flyer image not found: ${FLYER_PATH}`);
  }
  mkdirSync(CROP_DIR, { recursive: true });
  const yStart = 232;
  const rowH = 81.5;
  const left = 298;
  const width = 128;
  const height = 70;
  const paths = [];
  for (let i = 0; i < ITEMS.length; i++) {
    const top = Math.round(yStart + i * rowH);
    const dest = join(CROP_DIR, `thumb_${i}.jpg`);
    await sharp(FLYER_PATH).extract({ left, top, width, height }).jpeg({ quality: 92 }).toFile(dest);
    paths.push(dest);
  }
  return paths;
}

async function fetchEvent(token) {
  const { res, json, text } = await apiFetch(`/api/event-details/${EVENT_ID}`, { method: 'GET' }, token);
  if (!res.ok) {
    throw new Error(`GET event ${EVENT_ID} failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return json;
}

async function fetchAgenda(token) {
  const qs = new URLSearchParams({
    'eventId.equals': String(EVENT_ID),
    sort: 'sortOrder,asc',
    size: '200',
  });
  const { res, json, text } = await apiFetch(`/api/event-agenda-items?${qs}`, { method: 'GET' }, token);
  if (!res.ok) {
    throw new Error(`GET agenda failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return parseList(json);
}

async function crudSmokeTest(token) {
  console.log('[agenda] CRUD smoke test…');
  const { res: createRes, json: created, text: createText } = await apiFetch(
    '/api/event-agenda-items',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId: TENANT_ID,
        startTime: '11:59 PM',
        endTime: null,
        title: 'CRUD SMOKE TEST (DELETE ME)',
        description: 'Temporary row used to verify JWT CRUD',
        scheduleDate: SCHEDULE_DATE,
        sortOrder: 99,
        isPublished: false,
        event: { id: EVENT_ID },
      }),
    },
    token
  );
  if (!createRes.ok) {
    throw new Error(`POST smoke failed (${createRes.status}): ${createText.slice(0, 400)}`);
  }
  const id = created?.id;
  if (id == null) throw new Error(`POST smoke returned no id: ${JSON.stringify(created)}`);
  console.log(`[agenda] POST ok id=${id}`);

  const { res: getRes, json: got, text: getText } = await apiFetch(
    `/api/event-agenda-items/${id}`,
    { method: 'GET' },
    token
  );
  if (!getRes.ok) throw new Error(`GET one failed (${getRes.status}): ${getText.slice(0, 400)}`);
  console.log(`[agenda] GET one ok title=${got?.title}`);

  const { res: patchRes, text: patchText } = await apiFetch(
    `/api/event-agenda-items/${id}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/merge-patch+json' },
      body: JSON.stringify({ id, title: 'CRUD SMOKE TEST PATCHED', isPublished: false }),
    },
    token
  );
  if (!patchRes.ok) throw new Error(`PATCH failed (${patchRes.status}): ${patchText.slice(0, 400)}`);
  console.log('[agenda] PATCH ok');

  const { res: delRes, text: delText } = await apiFetch(
    `/api/event-agenda-items/${id}`,
    { method: 'DELETE' },
    token
  );
  if (!delRes.ok) throw new Error(`DELETE failed (${delRes.status}): ${delText.slice(0, 400)}`);
  console.log('[agenda] DELETE ok');
}

async function uploadThumbnail(token, filePath, item) {
  const buf = readFileSync(filePath);
  const formData = new FormData();
  const fileName = `onam-agenda-${item.sortOrder}-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
  formData.append('file', new File([buf], fileName, { type: 'image/jpeg' }));
  const params = new URLSearchParams({
    eventId: String(EVENT_ID),
    eventFlyer: 'false',
    isEventManagementOfficialDocument: 'false',
    isHeroImage: 'false',
    isActiveHeroImage: 'false',
    isHomePageHeroImage: 'false',
    isFeaturedEventImage: 'false',
    isFeaturedImage: 'false',
    isPublic: 'true',
    title: `${item.title} agenda thumbnail`.slice(0, 120),
    description: (item.description || item.title).slice(0, 200),
    tenantId: TENANT_ID,
    displayOrder: String(20 + item.sortOrder),
  });
  const { res, json, text } = await apiFetch(
    `/api/event-medias/upload?${params.toString()}`,
    { method: 'POST', body: formData },
    token
  );
  if (!res.ok) {
    throw new Error(`Upload ${fileName} failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return extractMedia(json);
}

async function seedItems(token, crops, existing) {
  const byTitle = new Map(existing.map((row) => [String(row.title || '').toUpperCase(), row]));
  for (const item of ITEMS) {
    const crop = crops[item.sortOrder];
    const media = await uploadThumbnail(token, crop, item);
    console.log(`[agenda] uploaded ${item.title} media id=${media.id} url=${media.url ? 'yes' : 'no'}`);

    const already = byTitle.get(item.title.toUpperCase());
    const payload = {
      tenantId: TENANT_ID,
      startTime: item.startTime,
      endTime: item.endTime,
      title: item.title,
      description: item.description,
      scheduleDate: SCHEDULE_DATE,
      sortOrder: item.sortOrder,
      isPublished: true,
      imageUrl: media.url,
      event: { id: EVENT_ID },
      eventMedia: media.id != null ? { id: media.id } : null,
    };

    if (already?.id) {
      const { res, text } = await apiFetch(
        `/api/event-agenda-items/${already.id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/merge-patch+json' },
          body: JSON.stringify({ id: already.id, ...payload }),
        },
        token
      );
      if (!res.ok) throw new Error(`PATCH ${item.title} failed (${res.status}): ${text.slice(0, 400)}`);
      console.log(`[agenda] updated existing id=${already.id} ${item.title} isPublished=true`);
    } else {
      const { res, json, text } = await apiFetch(
        '/api/event-agenda-items',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
        token
      );
      if (!res.ok) throw new Error(`POST ${item.title} failed (${res.status}): ${text.slice(0, 400)}`);
      console.log(`[agenda] created id=${json?.id} ${item.title} isPublished=true`);
    }
  }
}

async function main() {
  assertEnv();
  console.log(`[agenda] API=${API_BASE_URL} tenant=${TENANT_ID} eventId=${EVENT_ID}`);
  const crops = await cropThumbnails();
  const token = await getServiceJwt();

  const event = await fetchEvent(token);
  console.log(
    `[agenda] event ${EVENT_ID}: "${event.title}" start=${event.startDate} isActive=${event.isActive}`
  );
  if (event.isActive === false) {
    const { res, text } = await apiFetch(
      `/api/event-details/${EVENT_ID}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify({ id: EVENT_ID, isActive: true }),
      },
      token
    );
    if (!res.ok) throw new Error(`Could not activate event (${res.status}): ${text.slice(0, 400)}`);
    console.log('[agenda] set event isActive=true');
  }

  await crudSmokeTest(token);
  const existing = await fetchAgenda(token);
  console.log(`[agenda] existing rows before seed: ${existing.length}`);
  await seedItems(token, crops, existing);

  const publishedQs = new URLSearchParams({
    'eventId.equals': String(EVENT_ID),
    'isPublished.equals': 'true',
    sort: 'sortOrder,asc',
    size: '200',
  });
  const { res, json, text } = await apiFetch(
    `/api/event-agenda-items?${publishedQs}`,
    { method: 'GET' },
    token
  );
  if (!res.ok) throw new Error(`Published list failed (${res.status}): ${text.slice(0, 400)}`);
  const published = parseList(json);
  console.log('[agenda] published rows:');
  for (const row of published) {
    console.log(`  ${row.sortOrder} ${row.startTime}${row.endTime ? ' – ' + row.endTime : ''}  ${row.title}  pub=${row.isPublished}`);
  }
}

main().catch((err) => {
  console.error('[agenda] failed:', err);
  process.exit(1);
});
