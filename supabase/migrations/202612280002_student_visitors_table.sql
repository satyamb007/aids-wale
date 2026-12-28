-- ============================================================================
-- AIDS WALE — Server-Side Student Visitors & Session Revocation
-- Preserves all existing profiles, resources, activity_logs, and settings.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.student_visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_token uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  visitor_name text NOT NULL
    CHECK (char_length(trim(visitor_name)) BETWEEN 2 AND 80),
  first_visited_at timestamptz NOT NULL DEFAULT now(),
  last_visited_at timestamptz NOT NULL DEFAULT now()
);

-- Safe schema upgrade if an earlier version of student_visitors exists
ALTER TABLE public.student_visitors
  ADD COLUMN IF NOT EXISTS visitor_token uuid DEFAULT gen_random_uuid();
ALTER TABLE public.student_visitors
  ADD COLUMN IF NOT EXISTS first_visited_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.student_visitors
  ADD COLUMN IF NOT EXISTS last_visited_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'student_visitors'
      AND column_name = 'visited_at'
  ) THEN
    EXECUTE '
      UPDATE public.student_visitors
      SET first_visited_at = COALESCE(visited_at, first_visited_at),
          last_visited_at = COALESCE(visited_at, last_visited_at)
      WHERE visited_at IS NOT NULL
    ';
  END IF;
END $$;

UPDATE public.student_visitors
SET visitor_token = gen_random_uuid()
WHERE visitor_token IS NULL;

ALTER TABLE public.student_visitors
  ALTER COLUMN visitor_token SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_student_visitors_token
  ON public.student_visitors (visitor_token);

CREATE INDEX IF NOT EXISTS idx_student_visitors_last_visited
  ON public.student_visitors (last_visited_at DESC);

ALTER TABLE public.student_visitors ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.student_visitors FROM anon, authenticated;
GRANT SELECT, DELETE ON public.student_visitors TO authenticated;

DROP POLICY IF EXISTS "visitors_insert_public" ON public.student_visitors;
DROP POLICY IF EXISTS "visitors_select_admin_only" ON public.student_visitors;
CREATE POLICY "visitors_select_admin_only"
  ON public.student_visitors FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "visitors_delete_admin_only" ON public.student_visitors;
CREATE POLICY "visitors_delete_admin_only"
  ON public.student_visitors FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Register or refresh a student visitor session without exposing other visitors
CREATE OR REPLACE FUNCTION public.register_student_visitor(
  p_visitor_token uuid,
  p_visitor_name text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean text := trim(coalesce(p_visitor_name, ''));
  v_row public.student_visitors%ROWTYPE;
BEGIN
  IF p_visitor_token IS NULL THEN
    RAISE EXCEPTION 'Visitor session token is required.';
  END IF;

  IF char_length(v_clean) < 2 OR char_length(v_clean) > 80 THEN
    RAISE EXCEPTION 'Visitor name must be between 2 and 80 characters.';
  END IF;

  INSERT INTO public.student_visitors (visitor_token, visitor_name, first_visited_at, last_visited_at)
  VALUES (p_visitor_token, v_clean, now(), now())
  ON CONFLICT (visitor_token) DO UPDATE
    SET visitor_name = EXCLUDED.visitor_name,
        last_visited_at = now()
  RETURNING * INTO v_row;

  RETURN jsonb_build_object(
    'active', true,
    'id', v_row.id,
    'visitor_name', v_row.visitor_name,
    'first_visited_at', v_row.first_visited_at,
    'last_visited_at', v_row.last_visited_at
  );
END;
$$;

-- Verify a returning visitor token and update last_visited_at; returns active=false if removed by admin
CREATE OR REPLACE FUNCTION public.touch_student_visitor(
  p_visitor_token uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.student_visitors%ROWTYPE;
BEGIN
  IF p_visitor_token IS NULL THEN
    RETURN jsonb_build_object('active', false);
  END IF;

  UPDATE public.student_visitors
  SET last_visited_at = now()
  WHERE visitor_token = p_visitor_token
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('active', false);
  END IF;

  RETURN jsonb_build_object(
    'active', true,
    'visitor_name', v_row.visitor_name,
    'first_visited_at', v_row.first_visited_at,
    'last_visited_at', v_row.last_visited_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.register_student_visitor(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_student_visitor(uuid, text) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.touch_student_visitor(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.touch_student_visitor(uuid) TO anon, authenticated;
