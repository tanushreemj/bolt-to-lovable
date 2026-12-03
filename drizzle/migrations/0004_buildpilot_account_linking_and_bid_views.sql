CREATE OR REPLACE FUNCTION public.link_client_account(p_client_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE caller_id uuid := (SELECT auth.uid()); caller_email text; confirmed_at timestamptz;
BEGIN
  IF caller_id IS NULL THEN RAISE EXCEPTION 'Sign in to link a client account'; END IF;
  SELECT email,email_confirmed_at INTO caller_email,confirmed_at FROM auth.users WHERE id=caller_id;
  IF caller_email IS NULL OR confirmed_at IS NULL THEN RAISE EXCEPTION 'Confirm this account email before linking'; END IF;
  UPDATE public.clients SET user_id=caller_id WHERE id=p_client_id AND owner_id=caller_id AND lower(email)=lower(caller_email);
  IF NOT FOUND THEN RAISE EXCEPTION 'No client record with this confirmed email was found'; END IF;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.link_client_account(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.link_client_account(uuid) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.get_auction_highest_bid(p_auction_id uuid)
RETURNS numeric LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE highest numeric;
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT EXISTS(
    SELECT 1 FROM public.auctions a WHERE a.id=p_auction_id AND (a.status IN('upcoming','active') OR a.owner_id=(SELECT auth.uid()) OR public.current_user_has_bid(a.id))
  ) THEN RAISE EXCEPTION 'Auction not available'; END IF;
  SELECT MAX(amount) INTO highest FROM public.auction_bids WHERE auction_id=p_auction_id;
  RETURN highest;
END $$;
REVOKE ALL ON FUNCTION public.get_auction_highest_bid(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.get_auction_highest_bid(uuid) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.place_auction_bid(p_auction_id uuid,p_amount numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE caller_id uuid:=(SELECT auth.uid()); a public.auctions%ROWTYPE; high numeric; bid_id uuid; at_time timestamptz;
BEGIN
  IF caller_id IS NULL THEN RAISE EXCEPTION 'Sign in to bid'; END IF;
  IF p_amount IS NULL OR p_amount<=0 THEN RAISE EXCEPTION 'Enter a positive bid'; END IF;
  SELECT * INTO a FROM public.auctions WHERE id=p_auction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Auction not found'; END IF;
  IF a.owner_id=caller_id THEN RAISE EXCEPTION 'You cannot bid on your own auction'; END IF;
  IF a.status='upcoming' AND a.starts_at<=now() THEN UPDATE public.auctions SET status='active' WHERE id=p_auction_id; a.status:='active'; END IF;
  IF a.status<>'active' OR now()<a.starts_at OR now()>=a.ends_at THEN RAISE EXCEPTION 'Auction is not accepting bids'; END IF;
  SELECT MAX(amount) INTO high FROM public.auction_bids WHERE auction_id=p_auction_id;
  IF p_amount<COALESCE(high+a.min_increment,a.starting_bid) THEN RAISE EXCEPTION 'Bid is below the minimum next bid'; END IF;
  at_time:=clock_timestamp();
  INSERT INTO public.auction_bids(auction_id,bidder_id,amount,placed_at) VALUES(p_auction_id,caller_id,p_amount,at_time) RETURNING id INTO bid_id;
  RETURN jsonb_build_object('id',bid_id,'amount',p_amount,'placed_at',at_time);
END $$;