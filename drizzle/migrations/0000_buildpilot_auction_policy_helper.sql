CREATE OR REPLACE FUNCTION public.current_user_has_bid(p_auction_id uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  has_bid boolean;
BEGIN
  EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.auction_bids WHERE auction_id = $1 AND bidder_id = $2)'
  INTO has_bid USING p_auction_id, (SELECT auth.uid());
  RETURN COALESCE(has_bid, false);
END;
$$;
REVOKE ALL ON FUNCTION public.current_user_has_bid(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_has_bid(uuid) TO authenticated, service_role;