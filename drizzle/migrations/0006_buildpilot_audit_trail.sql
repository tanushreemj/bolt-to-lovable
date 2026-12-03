CREATE OR REPLACE FUNCTION public.audit_buildpilot_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  target_id text;
  actor uuid := (SELECT auth.uid());
BEGIN
  IF TG_OP='DELETE' THEN target_id:=OLD.id::text; ELSE target_id:=NEW.id::text; END IF;
  INSERT INTO public.audit_logs(actor_id,action,entity,entity_id,details)
  VALUES(actor,lower(TG_OP),TG_TABLE_NAME,target_id,jsonb_build_object('record_id',target_id));
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.audit_buildpilot_change() FROM PUBLIC,anon,authenticated;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['clients','projects','project_stages','transactions','documents','workers','attendance','worker_payments','suppliers','materials','purchases','expenses','properties','property_images','property_visits','auctions','auction_bids','market_rates'] LOOP
    EXECUTE format('CREATE TRIGGER %I AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.audit_buildpilot_change()', 'audit_'||t, t);
  END LOOP;
END $$;