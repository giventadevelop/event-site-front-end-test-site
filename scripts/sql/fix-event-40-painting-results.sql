-- Fix Hibernate @Lob / PostgreSQL TEXT mismatch, then seed Parsippany Onam 2026
-- painting competition results onto event 40 (Kerala Center of New Jersey).
--
-- Root cause: Hibernate wrote pg_largeobject OIDs into TEXT columns
-- (description, rules_markdown, prize_details, notes, body_markdown, ...).
-- Those large objects no longer exist, so GET /api/event-competitions and
-- GET /api/event-competition-results return 500 "Unable to access lob stream".
-- Event 40 had settings + content-block stubs but no competitions/results.
-- The flyer winners were previously inserted on event 37.

BEGIN;

-- 1. Clear dangling OID strings from nullable TEXT columns so Hibernate
--    returns null instead of opening a missing large object.
UPDATE event_competition
SET description = NULL
WHERE description ~ '^[0-9]+$';

UPDATE event_competition
SET judgment_criteria_json = NULL
WHERE judgment_criteria_json ~ '^[0-9]+$';

UPDATE event_competition
SET rules_markdown = NULL
WHERE rules_markdown ~ '^[0-9]+$';

UPDATE event_competition_result
SET prize_details = NULL
WHERE prize_details ~ '^[0-9]+$';

UPDATE event_competition_result
SET notes = NULL
WHERE notes ~ '^[0-9]+$';

UPDATE event_competition_settings
SET eligibility_text = NULL
WHERE eligibility_text ~ '^[0-9]+$';

-- 2. Do NOT write plain text into body_markdown. Hibernate @Lob maps that
--    column as a PostgreSQL OID. Run fix-event-40-content-block-lobs.sql
--    after this script to restore pg_largeobject rows.

-- 3. Event 40 competitions (skip if already present).
INSERT INTO event_competition (
  tenant_id, event_id, name, description, competition_type, eligible_audience,
  category_code, division_label, fee_amount, requires_soundtrack, display_order,
  is_active, discipline_code, min_age, max_age, max_placements, requires_team_name,
  created_at, updated_at
)
SELECT
  'keralacenter_org_9', 40, v.name, NULL, 'INDIVIDUAL', 'YOUTH_ONLY',
  'PAINTING', v.division_label, 0, false, v.display_order,
  true, 'ART', v.min_age, v.max_age, v.max_placements, false,
  NOW(), NOW()
FROM (
  VALUES
    ('Group A (Ages 4-6)',  'Ages 4-6',  1, 4,  6, 3),
    ('Group B (Ages 7-11)', 'Ages 7-11', 2, 7, 11, 5),
    ('Group C (Ages 12-16)','Ages 12-16',3,12, 16, 3)
) AS v(name, division_label, display_order, min_age, max_age, max_placements)
WHERE NOT EXISTS (
  SELECT 1 FROM event_competition c
  WHERE c.event_id = 40 AND c.name = v.name
);

-- 4. Replace any prior event-40 results, then insert flyer winners.
DELETE FROM event_competition_result WHERE event_id = 40;

INSERT INTO event_competition_result (
  tenant_id, event_id, competition_id, display_name, placement, placement_label,
  prize_title, prize_details, points_awarded, winner_photo_url, notes,
  is_published, published_at, created_at, updated_at
)
SELECT
  'keralacenter_org_9',
  40,
  c.id,
  w.display_name,
  w.placement,
  w.placement_label,
  w.placement_label,
  NULL,
  w.points,
  NULL,
  NULL,
  true,
  NOW(),
  NOW(),
  NOW()
FROM event_competition c
JOIN (
  VALUES
    ('Group A (Ages 4-6)',  'Sahasra Sanjay',     1, '1st Place',        10),
    ('Group A (Ages 4-6)',  'Ayaansh Kukkadapu',  2, '2nd Place',         7),
    ('Group A (Ages 4-6)',  'Anvit Hora',         3, '3rd Place',         5),
    ('Group B (Ages 7-11)', 'Aanya Kukkadapu',     1, '1st Place',        10),
    ('Group B (Ages 7-11)', 'Dhwani Mukesh',       2, '2nd Place',         7),
    ('Group B (Ages 7-11)', 'Dhruv Mukesh',        3, '3rd Place',         5),
    ('Group B (Ages 7-11)', 'Satvik Shyam',        4, 'Special Mention',   0),
    ('Group B (Ages 7-11)', 'Lillian Lawrence',    5, 'Special Mention',   0),
    ('Group C (Ages 12-16)','Arnavi Sachidanand',  1, '1st Place',        10)
) AS w(comp_name, display_name, placement, placement_label, points)
  ON c.name = w.comp_name
WHERE c.event_id = 40;

-- 5. Content-block bodies are Hibernate @Lob OIDs. After this script, run
--    scripts/sql/fix-event-40-content-block-lobs.sql to write pg_largeobject
--    rows and point body_markdown at those OIDs.

-- 6. Keep the event flagged as a competition so the public Result button shows.
UPDATE event_details
SET is_competition_event = true,
    caption = COALESCE(NULLIF(caption, ''), 'Onam theme')
WHERE id = 40;

COMMIT;

SELECT 'event_40_competitions' AS label, id, name, min_age, max_age
FROM event_competition WHERE event_id = 40 ORDER BY display_order;

SELECT 'event_40_results' AS label, r.id, c.name AS group_name, r.placement, r.placement_label, r.display_name, r.is_published
FROM event_competition_result r
JOIN event_competition c ON c.id = r.competition_id
WHERE r.event_id = 40
ORDER BY c.display_order, r.placement NULLS LAST, r.id;
