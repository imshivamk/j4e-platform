-- Migration: Fix RSVP attending count auto-increment
-- Description: Add triggers to automatically update events.current_attendees when RSVPs are created/deleted

-- Function to increment attending count when RSVP is created
CREATE OR REPLACE FUNCTION increment_event_attendees()
RETURNS TRIGGER AS $$
BEGIN
  -- Only increment if status is 'registered'
  IF NEW.status = 'registered' THEN
    UPDATE events
    SET current_attendees = current_attendees + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.event_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to decrement attending count when RSVP is deleted or cancelled
CREATE OR REPLACE FUNCTION decrement_event_attendees()
RETURNS TRIGGER AS $$
BEGIN
  -- Decrement if old status was 'registered'
  IF OLD.status = 'registered' THEN
    UPDATE events
    SET current_attendees = GREATEST(current_attendees - 1, 0),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = OLD.event_id;
  END IF;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to handle RSVP status updates
CREATE OR REPLACE FUNCTION update_event_attendees_on_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- If status changed from 'registered' to something else, decrement
  IF OLD.status = 'registered' AND NEW.status != 'registered' THEN
    UPDATE events
    SET current_attendees = GREATEST(current_attendees - 1, 0),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.event_id;
  END IF;
  
  -- If status changed to 'registered' from something else, increment
  IF OLD.status != 'registered' AND NEW.status = 'registered' THEN
    UPDATE events
    SET current_attendees = current_attendees + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.event_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_increment_event_attendees ON event_rsvps;
DROP TRIGGER IF EXISTS trigger_decrement_event_attendees ON event_rsvps;
DROP TRIGGER IF EXISTS trigger_update_event_attendees_on_status_change ON event_rsvps;

-- Create trigger for INSERT (new RSVP)
CREATE TRIGGER trigger_increment_event_attendees
  AFTER INSERT ON event_rsvps
  FOR EACH ROW
  EXECUTE FUNCTION increment_event_attendees();

-- Create trigger for DELETE (cancelled RSVP)
CREATE TRIGGER trigger_decrement_event_attendees
  AFTER DELETE ON event_rsvps
  FOR EACH ROW
  EXECUTE FUNCTION decrement_event_attendees();

-- Create trigger for UPDATE (status change)
CREATE TRIGGER trigger_update_event_attendees_on_status_change
  AFTER UPDATE OF status ON event_rsvps
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION update_event_attendees_on_status_change();

-- Recalculate current_attendees for all events based on existing RSVPs
UPDATE events e
SET current_attendees = (
  SELECT COUNT(*)
  FROM event_rsvps r
  WHERE r.event_id = e.id
    AND r.status = 'registered'
);

-- Add comment
COMMENT ON FUNCTION increment_event_attendees() IS 'Auto-increment events.current_attendees when RSVP is created with registered status';
COMMENT ON FUNCTION decrement_event_attendees() IS 'Auto-decrement events.current_attendees when RSVP is deleted';
COMMENT ON FUNCTION update_event_attendees_on_status_change() IS 'Update events.current_attendees when RSVP status changes';