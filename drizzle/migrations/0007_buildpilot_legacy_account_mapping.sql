CREATE TABLE public.user_migration_map(
  legacy_user_id uuid PRIMARY KEY,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  role text NOT NULL CHECK(role IN('contractor','client')),
  user_id uuid UNIQUE,
  linked_at timestamptz
);
GRANT ALL ON public.user_migration_map TO service_role;
ALTER TABLE public.user_migration_map ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX user_migration_email_idx ON public.user_migration_map(lower(email));

CREATE OR REPLACE FUNCTION public.guard_transaction_immutability()
RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Transactions cannot be deleted'; END IF;
  IF TG_OP='UPDATE' AND NEW.status='verified' AND OLD.status<>'verified' THEN NEW.verified_at:=COALESCE(NEW.verified_at,now()); END IF;
  IF OLD.status='verified' AND current_setting('app.legacy_user_mapping',true)='on' AND NEW.status=OLD.status
     AND NEW.id=OLD.id AND NEW.client_id=OLD.client_id AND NEW.project_id IS NOT DISTINCT FROM OLD.project_id
     AND NEW.auction_id IS NOT DISTINCT FROM OLD.auction_id AND NEW.type=OLD.type AND NEW.amount=OLD.amount
     AND NEW.method=OLD.method AND NEW.reference_no=OLD.reference_no AND NEW.txn_date=OLD.txn_date
     AND NEW.description=OLD.description AND NEW.proof_path IS NOT DISTINCT FROM OLD.proof_path
     AND NEW.verified_at IS NOT DISTINCT FROM OLD.verified_at AND NEW.created_at=OLD.created_at THEN
    RETURN NEW;
  END IF;
  IF OLD.status='verified' AND NOT(NEW.status='rejected' AND NEW.id=OLD.id AND NEW.owner_id=OLD.owner_id AND NEW.client_id=OLD.client_id
     AND NEW.project_id IS NOT DISTINCT FROM OLD.project_id AND NEW.auction_id IS NOT DISTINCT FROM OLD.auction_id
     AND NEW.type=OLD.type AND NEW.amount=OLD.amount AND NEW.method=OLD.method AND NEW.reference_no=OLD.reference_no
     AND NEW.txn_date=OLD.txn_date AND NEW.description=OLD.description AND NEW.proof_path IS NOT DISTINCT FROM OLD.proof_path
     AND NEW.verified_at IS NOT DISTINCT FROM OLD.verified_at AND NEW.created_by IS NOT DISTINCT FROM OLD.created_by AND NEW.created_at=OLD.created_at) THEN
    RAISE EXCEPTION 'Verified transactions are immutable except for rejection';
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.claim_legacy_user()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  caller_id uuid := (SELECT auth.uid());
  caller_email text;
  email_confirmed timestamptz;
  mapping public.user_migration_map%ROWTYPE;
BEGIN
  IF caller_id IS NULL THEN RAISE EXCEPTION 'Sign in to restore your account'; END IF;
  SELECT email,email_confirmed_at INTO caller_email,email_confirmed FROM auth.users WHERE id=caller_id;
  IF caller_email IS NULL OR email_confirmed IS NULL THEN RAISE EXCEPTION 'Confirm this account email before restoring its data'; END IF;
  SELECT * INTO mapping FROM public.user_migration_map WHERE lower(email)=lower(caller_email) FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  IF mapping.user_id IS NOT NULL AND mapping.user_id<>caller_id THEN RAISE EXCEPTION 'This imported account is already linked'; END IF;
  UPDATE public.user_migration_map SET user_id=caller_id,linked_at=COALESCE(linked_at,now()) WHERE legacy_user_id=mapping.legacy_user_id;
  UPDATE public.profiles SET full_name=COALESCE(NULLIF(mapping.full_name,''),full_name),phone=COALESCE(NULLIF(mapping.phone,''),phone) WHERE id=caller_id;
  INSERT INTO public.user_roles(user_id,role) VALUES(caller_id,mapping.role) ON CONFLICT(user_id) DO UPDATE SET role=EXCLUDED.role;
  PERFORM set_config('app.legacy_user_mapping','on',true);
  PERFORM set_config('app.auction_rpc','on',true);
  UPDATE public.clients SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.clients SET user_id=caller_id WHERE user_id=mapping.legacy_user_id;
  UPDATE public.projects SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.transactions SET owner_id=caller_id,created_by=CASE WHEN created_by=mapping.legacy_user_id THEN caller_id ELSE created_by END WHERE owner_id=mapping.legacy_user_id OR created_by=mapping.legacy_user_id;
  UPDATE public.documents SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.notifications SET user_id=caller_id WHERE user_id=mapping.legacy_user_id;
  UPDATE public.audit_logs SET actor_id=caller_id WHERE actor_id=mapping.legacy_user_id;
  UPDATE public.workers SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.attendance SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.worker_payments SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.suppliers SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.materials SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.purchases SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.expenses SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.properties SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.property_images SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.property_visits SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.property_visits SET buyer_id=caller_id WHERE buyer_id=mapping.legacy_user_id;
  UPDATE public.auctions SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  UPDATE public.auctions SET winner_bidder_id=caller_id WHERE winner_bidder_id=mapping.legacy_user_id;
  UPDATE public.auction_bids SET bidder_id=caller_id WHERE bidder_id=mapping.legacy_user_id;
  UPDATE public.market_rates SET owner_id=caller_id WHERE owner_id=mapping.legacy_user_id;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.claim_legacy_user() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.claim_legacy_user() TO authenticated,service_role;