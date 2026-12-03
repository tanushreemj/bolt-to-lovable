CREATE OR REPLACE FUNCTION public.current_user_has_property_visit(p_property_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.property_visits AS v
    WHERE v.property_id = p_property_id
      AND v.buyer_id = (SELECT auth.uid())
  )
$function$;

REVOKE EXECUTE ON FUNCTION public.current_user_has_property_visit(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_has_property_visit(uuid) TO authenticated, service_role;

DROP POLICY properties_read_marketplace ON public.properties;

CREATE POLICY properties_read_marketplace
ON public.properties
FOR SELECT
TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  OR status IN ('available', 'under_auction')
  OR (SELECT public.current_user_has_property_visit(properties.id))
  OR EXISTS (
    SELECT 1
    FROM public.auctions AS a
    WHERE a.property_id = properties.id
      AND a.winner_bidder_id = (SELECT auth.uid())
  )
);