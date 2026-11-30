-- Immutable audit trail for administrator actions.
-- The table is append-only: UPDATE and DELETE privileges are revoked and
-- database triggers block both operations even from elevated clients.

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  actor_email TEXT,
  action TEXT NOT NULL,
  item_type TEXT NOT NULL,
  item_id TEXT,
  item_title TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_logs_created_idx
  ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS admin_audit_logs_actor_idx
  ON public.admin_audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_audit_logs_item_idx
  ON public.admin_audit_logs(item_type, item_id);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE UPDATE, DELETE ON public.admin_audit_logs FROM anon, authenticated;
REVOKE ALL ON public.admin_audit_logs FROM anon;

CREATE OR REPLACE FUNCTION public.prevent_admin_audit_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'admin audit log entries are immutable';
END;
$$;

DROP TRIGGER IF EXISTS prevent_admin_audit_log_update ON public.admin_audit_logs;
CREATE TRIGGER prevent_admin_audit_log_update
  BEFORE UPDATE ON public.admin_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_admin_audit_log_mutation();

DROP TRIGGER IF EXISTS prevent_admin_audit_log_delete ON public.admin_audit_logs;
CREATE TRIGGER prevent_admin_audit_log_delete
  BEFORE DELETE ON public.admin_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_admin_audit_log_mutation();
