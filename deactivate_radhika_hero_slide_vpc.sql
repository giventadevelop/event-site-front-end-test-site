BEGIN;
UPDATE public.tenant_settings
SET default_hero_image_urls_json = '[{"url":"https://eventapp-media-bucket.s3.us-east-2.amazonaws.com/dev/media/tenantId/kcnj_parsippany_8/default_hero_image/Dr_Radhika_final_1787424321188_f6354b7f.png","active":false,"fileName":"Dr_Radhika_final.png"}]',
    updated_at = now()
WHERE tenant_id = 'kcnj_parsippany_8' AND default_hero_image_urls_json LIKE '%Dr_Radhika_final_1787424321188_f6354b7f.png%';
UPDATE public.tenant_settings
SET default_hero_image_urls_json = '[{"url":"https://eventapp-media-bucket.s3.us-east-2.amazonaws.com/dev/media/tenantId/kcnj_parsippany_8/default_hero_image/Dr_Radhika_final_1787424321188_f6354b7f.png","active":false}]',
    updated_at = now()
WHERE tenant_id = 'keralacenter_org_9' AND default_hero_image_urls_json LIKE '%Dr_Radhika_final_1787424321188_f6354b7f.png%';
SELECT id, tenant_id, default_hero_image_urls_json FROM public.tenant_settings WHERE tenant_id IN ('kcnj_parsippany_8','keralacenter_org_9') ORDER BY id;
COMMIT;
