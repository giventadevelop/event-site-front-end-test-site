-- Restore pg_largeobject rows for @Lob TEXT columns and fix invalid discipline enum.
-- Hibernate maps String @Lob as PostgreSQL OID; the TEXT column must store the OID number.

BEGIN;

UPDATE event_competition
SET discipline_code = 'ART'
WHERE discipline_code = 'PAINTING';

DO $$
DECLARE
  oid_notes oid;
  oid_podium oid;
  oid_empty oid;
  podium text;
BEGIN
  podium := $j$[
  {"displayName":"Sahasra Sanjay","placement":1,"placementLabel":"1st Place","competition":{"name":"Group A (Ages 4-6)"}},
  {"displayName":"Ayaansh Kukkadapu","placement":2,"placementLabel":"2nd Place","competition":{"name":"Group A (Ages 4-6)"}},
  {"displayName":"Anvit Hora","placement":3,"placementLabel":"3rd Place","competition":{"name":"Group A (Ages 4-6)"}},
  {"displayName":"Aanya Kukkadapu","placement":1,"placementLabel":"1st Place","competition":{"name":"Group B (Ages 7-11)"}},
  {"displayName":"Dhwani Mukesh","placement":2,"placementLabel":"2nd Place","competition":{"name":"Group B (Ages 7-11)"}},
  {"displayName":"Dhruv Mukesh","placement":3,"placementLabel":"3rd Place","competition":{"name":"Group B (Ages 7-11)"}},
  {"displayName":"Satvik Shyam","placement":4,"placementLabel":"Special Mention","competition":{"name":"Group B (Ages 7-11)"}},
  {"displayName":"Lillian Lawrence","placement":5,"placementLabel":"Special Mention","competition":{"name":"Group B (Ages 7-11)"}},
  {"displayName":"Arnavi Sachidanand","placement":1,"placementLabel":"1st Place","competition":{"name":"Group C (Ages 12-16)"}}
]$j$;

  oid_notes := lo_from_bytea(0, convert_to(
    'Congratulations to all the winners! Parsippany Onam 2026 Painting Competition - Kerala Center of New Jersey.',
    'UTF8'
  ));
  oid_podium := lo_from_bytea(0, convert_to(podium, 'UTF8'));
  oid_empty := lo_from_bytea(0, convert_to('[]', 'UTF8'));

  UPDATE event_competition_content_block
  SET body_markdown = oid_notes::text
  WHERE block_type = 'RESULTS';

  UPDATE event_competition_content_block
  SET body_markdown = oid_podium::text
  WHERE event_id IN (37, 40) AND block_type = 'RESULTS_PODIUM';

  UPDATE event_competition_content_block
  SET body_markdown = oid_empty::text
  WHERE event_id = 35 AND block_type = 'RESULTS_PODIUM';
END $$;

COMMIT;

SELECT id, event_id, block_type, left(body_markdown, 20) AS body_oid
FROM event_competition_content_block
ORDER BY id;
