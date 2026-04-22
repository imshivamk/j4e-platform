import { supabase } from '../lib/supabase';

export const rsvpService = {
  /**
   * Create RSVP for an event
   */
  async createRSVP(eventId, rsvpData) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      // Check if user already has RSVP for this event
      const { data: existingRSVP, error: checkError } = await supabase?.from('event_rsvps')?.select('id, status')?.eq('event_id', eventId)?.eq('user_id', user?.id)?.maybeSingle();

      if (checkError) throw checkError;

      // If already registered, return existing RSVP
      if (existingRSVP) {
        return {
          ...existingRSVP,
          alreadyRegistered: true,
          message: 'You have already registered for this event'
        };
      }

      // Create new RSVP
      const { data, error } = await supabase?.from('event_rsvps')?.insert({
          event_id: eventId,
          user_id: user?.id,
          full_name: rsvpData?.fullName,
          email: rsvpData?.email,
          phone: rsvpData?.phone,
          payment_method: rsvpData?.paymentMethod,
          payment_status: 'pending',
          status: 'registered'
        })?.select(`
          *,
          event:events(id, title, start_date, location)
        `)?.single();

      if (error) throw error;

      return {
        ...data,
        message: 'You are registered. Please pay at the event.'
      };
    } catch (error) {
      console.error('Error creating RSVP:', error);
      throw error;
    }
  },

  /**
   * Check if user has RSVP for an event
   */
  async checkRSVP(eventId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) return null;

      const { data, error } = await supabase?.from('event_rsvps')?.select('*')?.eq('event_id', eventId)?.eq('user_id', user?.id)?.maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error checking RSVP:', error);
      return null;
    }
  },

  /**
   * Cancel RSVP for an event
   */
  async cancelRSVP(eventId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('event_rsvps')?.delete()?.eq('event_id', eventId)?.eq('user_id', user?.id);

      if (error) throw error;

      return { message: 'RSVP cancelled successfully' };
    } catch (error) {
      console.error('Error cancelling RSVP:', error);
      throw error;
    }
  },

  /**
   * Get all RSVPs for a user
   */
  async getUserRSVPs() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase?.from('event_rsvps')?.select(`
          *,
          event:events(
            id,
            title,
            start_date,
            end_date,
            location,
            banner_image_url,
            event_type
          )
        `)?.eq('user_id', user?.id)?.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user RSVPs:', error);
      throw error;
    }
  },

  /**
   * Get all RSVPs for an event (for event hosts)
   */
  async getEventRSVPs(eventId) {
    try {
      const { data, error } = await supabase?.from('event_rsvps')?.select(`
          *,
          user:profiles(
            id,
            full_name,
            email,
            avatar_url
          )
        `)?.eq('event_id', eventId)?.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching event RSVPs:', error);
      throw error;
    }
  }
};