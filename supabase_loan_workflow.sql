-- Apply after supabase_schema.sql on a fresh install, or by itself on an existing database.
-- No data is rewritten. Existing issued loans keep their current stock allocation.
CREATE OR REPLACE FUNCTION public.transition_hardware_loan(
  loan_id text, previous_status text, next_status text,
  inspection_out text, inspection_in text, notes text, inspection_checklist jsonb,
  return_history jsonb, return_defect jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  loan public.loans%ROWTYPE;
BEGIN
  IF NOT COALESCE(
    (previous_status = 'Pending Approval' AND next_status IN ('Approved / Awaiting Pickup', 'Rejected'))
    OR (previous_status = 'Approved / Awaiting Pickup' AND next_status = 'Active / Issued')
    OR (previous_status IN ('Active / Issued', 'Overdue') AND next_status = 'Returned'),
    false
  ) THEN
    RAISE EXCEPTION 'Invalid loan transition.';
  END IF;

  -- Lock the request before touching its inventory row. Retried/stale actions
  -- cannot change stock after the request has already advanced.
  UPDATE public.loans AS l SET
    status = next_status,
    condition_out = inspection_out,
    condition_in = inspection_in,
    audit_notes = notes,
    checklist = inspection_checklist
  WHERE l.id = loan_id AND l.status = previous_status
  RETURNING l.* INTO loan;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'This loan has already changed. Refresh and try again.';
  END IF;

  IF next_status = 'Approved / Awaiting Pickup' THEN
    UPDATE public.hardware AS h SET
      available_units = h.available_units - 1,
      status = CASE WHEN h.available_units = 1 THEN 'On Loan' ELSE h.status END
    WHERE h.id = loan.hardware_id AND h.available_units > 0 AND h.status <> 'Under Maintenance';
    IF NOT FOUND THEN
      RAISE EXCEPTION 'No units can be reserved for this request.';
    END IF;
  ELSIF next_status = 'Active / Issued' THEN
    UPDATE public.hardware AS h SET current_borrower = jsonb_build_object(
      'name', loan.user_name, 'matric', loan.user_matric, 'dueDate', loan.due_date
    ) WHERE h.id = loan.hardware_id AND h.status <> 'Under Maintenance';
    IF NOT FOUND THEN
      RAISE EXCEPTION 'This equipment is not available for pickup.';
    END IF;
  ELSIF next_status = 'Returned' THEN
    UPDATE public.hardware AS h SET
      available_units = LEAST(h.total_units, h.available_units + 1),
      status = CASE
        WHEN h.status = 'Under Maintenance' OR return_history->>'returnCondition' = 'Needs Service'
          THEN 'Under Maintenance'
        ELSE 'Available'
      END,
      health_percentage = CASE return_history->>'returnCondition'
        WHEN 'Minor Scratches' THEN GREATEST(70, h.health_percentage - 3)
        WHEN 'Needs Service' THEN GREATEST(40, h.health_percentage - 15)
        ELSE h.health_percentage
      END,
      loan_history = CASE WHEN return_history IS NULL THEN h.loan_history
        ELSE jsonb_build_array(return_history) || COALESCE(h.loan_history, '[]'::jsonb) END,
      defects = CASE WHEN return_defect IS NULL THEN h.defects
        ELSE jsonb_build_array(return_defect) || COALESCE(h.defects, '[]'::jsonb) END,
      current_borrower = CASE
        WHEN h.current_borrower->>'matric' = loan.user_matric THEN NULL
        ELSE h.current_borrower
      END
    WHERE h.id = loan.hardware_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Could not find the hardware to restock.';
    END IF;
  END IF;
END;
$$;
