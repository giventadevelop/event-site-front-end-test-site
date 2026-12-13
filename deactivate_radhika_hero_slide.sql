-- KCNJ (kcnj_parsippany_8): switch off the Dr Radhika default hero slide so the
-- homepage hero goes back to event flyers + the bundled KCNJ collage.
-- Before (2026-12-03): the slide was saved with "active":true.

BEGIN;

UPDATE public.tenant_settings
SET default_hero_image_urls_json = '[{"url":"https://eventapp-media-bucket.s3.us-east-2.amazonaws.com/dev/media/tenantId/kcnj_parsippany_8/default_hero_image/Dr_Radhika_final_1787424321188_f6354b7f.png","active":false,"fileName":"Dr_Radhika_final.png"}]',
    updated_at = now()
WHERE tenant_id = 'kcnj_parsippany_8';
-- Expect: UPDATE 1

SELECT id, tenant_id, default_hero_image_urls_json
FROM public.tenant_settings
WHERE tenant_id = 'kcnj_parsippany_8';

COMMIT;

-- Undo: run the same UPDATE with "active":true.

-- Also run 2026-12-03 for kcnj-prod's tenant (keralacenter_org_9, row 15):
BEGIN;
UPDATE public.tenant_settings
SET default_hero_image_urls_json = '[{"url":"https://eventapp-media-bucket.s3.us-east-2.amazonaws.com/dev/media/tenantId/kcnj_parsippany_8/default_hero_image/Dr_Radhika_final_1787424321188_f6354b7f.png","active":false}]',
    updated_at = now()
WHERE id = 15 AND tenant_id = 'keralacenter_org_9';
SELECT id, tenant_id, default_hero_image_urls_json FROM public.tenant_settings WHERE id = 15;
COMMIT;
