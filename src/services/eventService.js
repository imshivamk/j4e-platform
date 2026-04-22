import { supabase } from '../lib/supabase';
import emailNotificationService from './emailNotificationService';

// Helper function to convert snake_case to camelCase
const toCamelCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  
  if (Array.isArray(obj)) {
    return obj?.map(item => toCamelCase(item));
  }

  return Object.keys(obj)?.reduce((acc, key) => {
    const camelKey = key?.replace(/_([a-z])/g, (_, letter) => letter?.toUpperCase());
    acc[camelKey] = toCamelCase(obj?.[key]);
    return acc;
  }, {});
};

// Helper function to convert camelCase to snake_case
const toSnakeCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  
  if (Array.isArray(obj)) {
    return obj?.map(item => toSnakeCase(item));
  }

  return Object.keys(obj)?.reduce((acc, key) => {
    const snakeKey = key?.replace(/([A-Z])/g, '_$1')?.toLowerCase();
    acc[snakeKey] = toSnakeCase(obj?.[key]);
    return acc;
  }, {});
};

export const eventService = {
  /**
   * Get all published events with host information
   */
  async getAllEvents() {
    try {
      const { data, error } = await supabase?.from('events')?.select(`
          *,
          host:profiles!host_id (
            id,
            full_name,
            avatar_url,
            company,
            designation
          )
        `)?.eq('is_published', true)?.order('start_date', { ascending: true });

      if (error) throw error;

      return toCamelCase(data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  },

  /**
   * Get published events with optional filters and pagination
   * @param {Object} options - Filter options
   * @param {number} options.limit - Maximum number of events to return
   * @param {boolean} options.upcoming - Filter for upcoming events only
   * @param {number} options.offset - Pagination offset
   * @param {string} options.category - Filter by category
   * @param {string} options.eventType - Filter by event type (online, offline, hybrid)
   * @param {string} options.search - Search term for title/description
   */
  async getPublishedEvents(options = {}) {
    try {
      const { limit, upcoming, offset = 0, category, eventType, search } = options;
      
      let query = supabase
        ?.from('events')
        ?.select(`
          *,
          host:profiles!host_id (
            id,
            full_name,
            avatar_url,
            company,
            designation
          )
        `, { count: 'exact' })
        ?.eq('is_published', true)
        ?.eq('status', 'active')
        ?.order('start_date', { ascending: true });

      // Filter for upcoming events
      if (upcoming) {
        const now = new Date()?.toISOString();
        query = query?.gte('start_date', now);
      }

      // Filter by category
      if (category && category !== 'all') {
        query = query?.eq('category', category);
      }

      // Filter by event type
      if (eventType && eventType !== 'all') {
        query = query?.eq('event_type', eventType);
      }

      // Search filter
      if (search) {
        query = query?.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      }

      // Apply pagination
      if (limit) {
        query = query?.range(offset, offset + limit - 1);
      }

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        events: toCamelCase(data || []),
        total: count || 0
      };
    } catch (error) {
      console.error('Error fetching published events:', error);
      throw error;
    }
  },

  /**
   * Get event by ID with all related data
   */
  async getEventById(eventId) {
    try {
      const { data, error } = await supabase?.from('events')?.select(`
          *,
          host:profiles!host_id (
            id,
            full_name,
            avatar_url,
            company,
            designation,
            bio
          ),
          rsvps:event_rsvps (
            id,
            user_id,
            status,
            created_at,
            user:profiles!user_id (
              id,
              full_name,
              avatar_url,
              designation,
              company
            )
          )
        `)?.eq('id', eventId)?.single();

      if (error) throw error;

      // Transform policies from text to array format for EventPolicies component
      const transformedData = toCamelCase(data);
      
      // Convert policies text fields to array format
      const policiesArray = [];
      
      if (transformedData?.policies) {
        policiesArray?.push({
          id: 'general-policies',
          title: 'Event Rules',
          content: transformedData?.policies
        });
      }
      
      if (transformedData?.refundPolicy) {
        policiesArray?.push({
          id: 'refund-policy',
          title: 'Refund Policy',
          content: transformedData?.refundPolicy
        });
      }
      
      // Add default policies if none exist
      if (policiesArray?.length === 0) {
        policiesArray?.push({
          id: 'default-policy',
          title: 'Event Policies',
          content: 'Please contact the event host for specific event policies and guidelines.'
        });
      }
      
      transformedData.policiesArray = policiesArray;

      return transformedData;
    } catch (error) {
      console.error('Error fetching event details:', error);
      throw error;
    }
  },

  /**
   * Get events statistics
   */
  async getEventsStats() {
    try {
      // Get total published events count
      const { count: totalEvents, error: eventsError } = await supabase?.from('events')?.select('*', { count: 'exact', head: true })?.eq('is_published', true);

      if (eventsError) throw eventsError;

      // Get total attendees (sum of current_attendees)
      const { data: attendeesData, error: attendeesError } = await supabase?.from('events')?.select('current_attendees')?.eq('is_published', true);

      if (attendeesError) throw attendeesError;

      const totalAttendees = attendeesData?.reduce((sum, event) => sum + (event?.current_attendees || 0), 0) || 0;

      // Get unique cities count
      const { data: citiesData, error: citiesError } = await supabase?.from('events')?.select('city')?.eq('is_published', true)?.not('city', 'is', null);

      if (citiesError) throw citiesError;

      const uniqueCities = new Set(citiesData?.map(e => e.city))?.size;

      // Get virtual events count
      const { count: virtualEvents, error: virtualError } = await supabase?.from('events')?.select('*', { count: 'exact', head: true })?.eq('is_published', true)?.in('event_type', ['online', 'hybrid']);

      if (virtualError) throw virtualError;

      return {
        totalEvents: totalEvents || 0,
        totalAttendees,
        cities: uniqueCities,
        virtualEvents: virtualEvents || 0
      };
    } catch (error) {
      console.error('Error fetching events stats:', error);
      throw error;
    }
  },

  /**
   * Create a new event
   * @param {Object} eventData - Event data to create
   */
  async createEvent(eventData) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      // Remove publishImmediately from eventData to avoid database error
      const { publishImmediately, ...restEventData } = eventData;

      // Convert camelCase to snake_case for database
      const dbData = toSnakeCase({
        ...restEventData,
        hostId: user?.id,
        currentAttendees: 0,
        // Use is_published instead of publish_immediately (which doesn't exist in schema)
        isPublished: publishImmediately || false,
        isFeatured: false
      });

      // Use timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Event creation timed out after 15 seconds')), 15000)
      );

      const insertPromise = supabase
        ?.from('events')
        ?.insert(dbData)
        ?.select(`
          *,
          host:profiles!host_id (
            id,
            full_name,
            avatar_url,
            company,
            designation
          )
        `)
        ?.single();

      const { data, error } = await Promise.race([insertPromise, timeoutPromise]);

      if (error) throw error;

      return toCamelCase(data);
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },

  /**
   * Update an existing event
   * @param {string} eventId - Event ID
   * @param {Object} eventData - Updated event data
   */
  async updateEvent(eventId, eventData) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const dbData = toSnakeCase(eventData);

      const { data, error } = await supabase
        ?.from('events')
        ?.update(dbData)
        ?.eq('id', eventId)
        ?.eq('host_id', user?.id)
        ?.select(`
          *,
          host:profiles!host_id (
            id,
            full_name,
            avatar_url,
            company,
            designation
          )
        `)
        ?.single();

      if (error) throw error;

      return toCamelCase(data);
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  },

  /**
   * Save event draft to localStorage
   * @param {Object} draftData - Draft event data
   */
  saveDraft(draftData) {
    try {
      localStorage?.setItem('event_draft', JSON.stringify(draftData));
      return true;
    } catch (error) {
      console.error('Error saving draft:', error);
      return false;
    }
  },

  /**
   * Load event draft from localStorage
   */
  loadDraft() {
    try {
      const draft = localStorage?.getItem('event_draft');
      return draft ? JSON.parse(draft) : null;
    } catch (error) {
      console.error('Error loading draft:', error);
      return null;
    }
  },

  /**
   * Clear event draft from localStorage
   */
  clearDraft() {
    try {
      localStorage?.removeItem('event_draft');
      return true;
    } catch (error) {
      console.error('Error clearing draft:', error);
      return false;
    }
  },

  /**
   * Register for an event
   */
  async registerForEvent(eventId, userId = null) {
    try {
      // Get current user if userId not provided
      if (!userId) {
        const { data: { user } } = await supabase?.auth?.getUser();
        if (!user) throw new Error('User not authenticated');
        userId = user?.id;
      }

      // Get user profile for registration details
      const { data: profile, error: profileError } = await supabase
        ?.from('profiles')
        ?.select('full_name, email, phone')
        ?.eq('id', userId)
        ?.single();

      if (profileError) throw profileError;

      // Check if user is already registered
      const { data: existingRegistration, error: checkError } = await supabase
        ?.from('event_rsvps')
        ?.select('id, status')
        ?.eq('event_id', eventId)
        ?.eq('user_id', userId)
        ?.maybeSingle();

      if (checkError) throw checkError;

      // If already registered, return existing registration
      if (existingRegistration) {
        return {
          ...existingRegistration,
          alreadyRegistered: true,
          message: 'You are already registered for this event'
        };
      }

      const { data, error } = await supabase?.from('event_rsvps')?.insert({
          event_id: eventId,
          user_id: userId,
          full_name: profile?.full_name || 'Unknown',
          email: profile?.email || '',
          phone: profile?.phone || '',
          payment_method: 'cash_on_event',
          payment_status: 'pending',
          status: 'registered'
        })?.select(`
          *,
          event:events(id, title, start_date, location, online_link),
          user:profiles(id, full_name, email)
        `)?.single();

      if (error) throw error;

      // Send registration confirmation email
      if (data?.user?.email && data?.event) {
        try {
          const appUrl = window.location?.origin;
          const eventDate = new Date(data.event.start_date);

          await emailNotificationService?.sendEventRegistrationConfirmation({
            userEmail: data?.user?.email,
            userName: data?.user?.full_name || 'User',
            eventTitle: data?.event?.title,
            eventDate: eventDate?.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            eventTime: eventDate?.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit'
            }),
            eventLocation: data?.event?.location || 'Online',
            eventLink: data?.event?.meeting_link || '',
            eventUrl: `${appUrl}/events/${eventId}`
          });
        } catch (emailError) {
          // Log email error but don't fail the registration
          console.warn('Failed to send registration confirmation email (non-critical):', emailError?.message || emailError);
        }
      }

      return data;
    } catch (error) {
      console.error('Error registering for event:', error);
      throw error;
    }
  },

  /**
   * Send event reminders to registered users
   * This should be called by a scheduled job (24h and 1h before event)
   * @param {string} eventId - Event ID
   * @param {string} reminderType - '24h' or '1h'
   */
  async sendEventReminders(eventId, reminderType = '24h') {
    try {
      // Get all registered attendees for the event
      const { data: registrations, error } = await supabase?.from('event_rsvps')?.select(`
          *,
          event:events(id, title, start_date, location, online_link),
          user:profiles(id, full_name, email)
        `)?.eq('event_id', eventId)?.eq('status', 'registered');

      if (error) throw error;

      const appUrl = window.location?.origin;
      const emailPromises = registrations?.map(async (registration) => {
        if (!registration?.user?.email || !registration?.event) return;

        const eventDate = new Date(registration.event.start_date);
        
        const emailParams = {
          userEmail: registration?.user?.email,
          userName: registration?.user?.full_name || 'User',
          eventTitle: registration?.event?.title || 'Event',
          eventDate: new Date(registration?.event?.start_date)?.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          eventLocation: registration?.event?.location || 'Online',
          eventLink: registration?.event?.online_link || '',
          eventUrl: `${appUrl}/events/${registration?.event?.id}`
        };

        try {
          if (reminderType === '24h') {
            await emailNotificationService?.sendEventReminder24h(emailParams);
          } else if (reminderType === '1h') {
            await emailNotificationService?.sendEventReminder1h(emailParams);
          }
        } catch (emailError) {
          console.error(`Failed to send ${reminderType} reminder to ${registration?.user?.email}:`, emailError);
        }
      }) || [];

      await Promise.allSettled(emailPromises);
      
      return { 
        success: true, 
        sentCount: registrations?.length || 0 
      };
    } catch (error) {
      console.error('Error sending event reminders:', error);
      throw error;
    }
  },

  /**
   * Cancel event registration
   */
  async cancelRegistration(eventId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('event_rsvps')?.update({
          status: 'cancelled',
          updated_at: new Date()?.toISOString()
        })?.eq('event_id', eventId)?.eq('user_id', user?.id)?.select()?.single();

      if (error) throw error;

      // Decrement current_attendees
      await supabase?.rpc('decrement', {
        row_id: eventId,
        table_name: 'events',
        column_name: 'current_attendees'
      });

      return toCamelCase(data);
    } catch (error) {
      console.error('Error cancelling registration:', error);
      throw error;
    }
  },

  /**
   * Check if user is registered for an event
   */
  async checkRegistration(eventId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) return { isRegistered: false, registration: null };

      const { data, error } = await supabase?.from('event_rsvps')?.select('*')?.eq('event_id', eventId)?.eq('user_id', user?.id)?.single();

      if (error && error?.code !== 'PGRST116') throw error;

      return {
        isRegistered: !!data && data?.status !== 'cancelled',
        registration: data ? toCamelCase(data) : null
      };
    } catch (error) {
      console.error('Error checking registration:', error);
      throw error;
    }
  },

  /**
   * Get all registrations for an event (host only)
   * @param {string} eventId - Event ID
   * @param {string} statusFilter - Optional status filter ('pending', 'confirmed', 'cancelled')
   */
  async getEventRegistrations(eventId, statusFilter = null) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      // Verify user is the event host
      const { data: event, error: eventError } = await supabase
        ?.from('events')
        ?.select('host_id')
        ?.eq('id', eventId)
        ?.single();

      if (eventError) throw eventError;
      if (event?.host_id !== user?.id) {
        throw new Error('Only event hosts can view all registrations');
      }

      let query = supabase
        ?.from('event_rsvps')
        ?.select(`
          *,
          user:profiles!user_id (
            id,
            full_name,
            avatar_url,
            email,
            designation,
            company
          )
        `)
        ?.eq('event_id', eventId)
        ?.order('registered_at', { ascending: false });

      if (statusFilter) {
        query = query?.eq('status', statusFilter);
      }

      const { data, error } = await query;

      if (error) throw error;

      return toCamelCase(data || []);
    } catch (error) {
      console.error('Error fetching event registrations:', error);
      throw error;
    }
  },

  /**
   * Approve a pending registration (host only)
   * @param {string} registrationId - Registration ID to approve
   */
  async approveRegistration(registrationId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      // Get registration details
      const { data: registration, error: regError } = await supabase
        ?.from('event_rsvps')
        ?.select('*, event:events!event_id(id, host_id, title)')
        ?.eq('id', registrationId)
        ?.single();

      if (regError) throw regError;

      // Verify user is the event host
      if (registration?.event?.host_id !== user?.id) {
        throw new Error('Only event hosts can approve registrations');
      }

      // Update registration status
      const { data, error } = await supabase
        ?.from('event_rsvps')
        ?.update({ status: 'confirmed' })
        ?.eq('id', registrationId)
        ?.select(`
          *,
          user:profiles!user_id (
            id,
            full_name,
            avatar_url,
            email
          )
        `)
        ?.single();

      if (error) throw error;

      return toCamelCase(data);
    } catch (error) {
      console.error('Error approving registration:', error);
      throw error;
    }
  },

  /**
   * Reject a registration (host only)
   * @param {string} registrationId - Registration ID to reject
   * @param {string} reason - Optional rejection reason
   */
  async rejectRegistration(registrationId, reason = null) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      // Get registration details
      const { data: registration, error: regError } = await supabase
        ?.from('event_rsvps')
        ?.select('*, event:events!event_id(id, host_id)')
        ?.eq('id', registrationId)
        ?.single();

      if (regError) throw regError;

      // Verify user is the event host
      if (registration?.event?.host_id !== user?.id) {
        throw new Error('Only event hosts can reject registrations');
      }

      // Update registration status
      const { data, error } = await supabase
        ?.from('event_rsvps')
        ?.update({
          status: 'cancelled',
          cancelled_at: new Date()?.toISOString(),
          cancellation_reason: reason
        })
        ?.eq('id', registrationId)
        ?.select(`
          *,
          user:profiles!user_id (
            id,
            full_name,
            avatar_url,
            email
          )
        `)
        ?.single();

      if (error) throw error;

      return toCamelCase(data);
    } catch (error) {
      console.error('Error rejecting registration:', error);
      throw error;
    }
  },

  /**
   * Cancel an event and notify all registered attendees
   * @param {string} eventId - Event ID
   * @param {string} cancellationReason - Reason for cancellation
   * @returns {Promise<Object>} Cancellation result
   */
  async cancelEvent(eventId, cancellationReason) {
    try {
      const { data, error } = await supabase?.rpc('cancel_event', {
        p_event_id: eventId,
        p_cancellation_reason: cancellationReason
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.error || 'Failed to cancel event');
      }

      // Trigger email notifications
      await triggerEventNotifications(data?.modification_id);

      return {
        success: true,
        notificationsQueued: data?.notifications_queued
      };
    } catch (error) {
      console.error('Error cancelling event:', error);
      throw error;
    }
  },

  /**
   * Reschedule an event and notify all registered attendees
   * @param {string} eventId - Event ID
   * @param {Object} rescheduleData - New event details
   * @returns {Promise<Object>} Rescheduling result
   */
  async rescheduleEvent(eventId, rescheduleData) {
    try {
      const { newStartDate, newEndDate, newLocation, rescheduleReason } = rescheduleData;

      const { data, error } = await supabase?.rpc('reschedule_event', {
        p_event_id: eventId,
        p_new_start_date: newStartDate,
        p_new_end_date: newEndDate,
        p_new_location: newLocation || null,
        p_reschedule_reason: rescheduleReason
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.error || 'Failed to reschedule event');
      }

      // Trigger email notifications
      await triggerEventNotifications(data?.modification_id);

      return {
        success: true,
        notificationsQueued: data?.notifications_queued
      };
    } catch (error) {
      console.error('Error rescheduling event:', error);
      throw error;
    }
  },

  /**
   * Trigger email notifications for event modifications
   * @param {string} modificationId - Modification ID
   */
  async triggerEventNotifications(modificationId) {
    try {
      // Call Supabase Edge Function to send emails
      const { error } = await supabase?.functions?.invoke('send-notification-email', {
        body: { modificationId }
      });

      if (error) {
        console.error('Error triggering notifications:', error);
      }
    } catch (error) {
      console.error('Error invoking notification function:', error);
    }
  },

  /**
   * Get event modification history
   * @param {string} eventId - Event ID
   * @returns {Promise<Array>} List of modifications
   */
  async getEventModificationHistory(eventId) {
    try {
      const { data, error } = await supabase?.from('event_modifications')?.select(`
          *,
          modified_by_user:modified_by (
            id,
            email,
            full_name
          )
        `)?.eq('event_id', eventId)?.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching modification history:', error);
      throw error;
    }
  },

  /**
   * Check if user is event host
   * @param {string} eventId - Event ID
   * @param {string} userId - User ID
   * @returns {Promise<boolean>} True if user is host
   */
  async isEventHost(eventId, userId) {
    try {
      const { data, error } = await supabase?.from('events')?.select('created_by')?.eq('id', eventId)?.single();

      if (error) throw error;
      return data?.created_by === userId;
    } catch (error) {
      console.error('Error checking event host:', error);
      return false;
    }
  }
};

export default eventService;

// Named exports for backward compatibility
export const cancelEvent = eventService?.cancelEvent?.bind(eventService);
export const rescheduleEvent = eventService?.rescheduleEvent?.bind(eventService);
export const getEventModificationHistory = eventService?.getEventModificationHistory?.bind(eventService);