DROP POLICY buildpilot_property_images_read ON storage.objects;

CREATE POLICY buildpilot_property_images_read
ON storage.objects
FOR SELECT
TO authenticated
USING (
  objects.bucket_id = 'buildpilot-properties'
  AND (
    (storage.foldername(objects.name))[1] = ((SELECT auth.uid())::text)
    OR EXISTS (
      SELECT 1
      FROM public.property_images AS pi
      JOIN public.properties AS p ON p.id = pi.property_id
      WHERE pi.storage_path = objects.name
        AND p.status IN ('available', 'under_auction')
    )
    OR EXISTS (
      SELECT 1
      FROM public.properties AS p
      WHERE p.cover_image = objects.name
        AND p.status IN ('available', 'under_auction')
    )
  )
);