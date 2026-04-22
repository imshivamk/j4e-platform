import { supabase } from '../lib/supabase';

export const recommendationService = {
  // Get recommended members based on skills, interests, and industry
  async getRecommendedMembers(limit = 5) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      
      // Return empty array if user is not authenticated instead of throwing error
      if (!user) {
        return [];
      }

      // Get current user's member profile
      const { data: currentMember } = await supabase?.from('members')?.select('skills, interests')?.eq('profile_id', user?.id)?.single();

      if (!currentMember) return [];

      // Get all members except current user
      const { data: members, error } = await supabase?.from('members')?.select(`*,profile:profile_id(id, full_name, avatar_url, designation, industry, location)`)?.neq('profile_id', user?.id)?.limit(20); // Get more than needed for scoring

      if (error) throw error;
      if (!members?.length) return [];

      // Score members based on similarity
      const scoredMembers = members?.map(member => {
        let score = 0;

        // Match skills
        const matchingSkills = member?.skills?.filter(skill => 
          currentMember?.skills?.includes(skill)
        )?.length || 0;
        score += matchingSkills * 3;

        // Match interests
        const matchingInterests = member?.interests?.filter(interest => 
          currentMember?.interests?.includes(interest)
        )?.length || 0;
        score += matchingInterests * 2;

        return {
          ...member,
          score
        };
      });

      // Sort by score and return top matches
      const topMembers = scoredMembers?.sort((a, b) => b?.score - a?.score)?.slice(0, limit)?.map(m => ({
          id: m?.profile?.id,
          fullName: m?.profile?.full_name,
          avatarUrl: m?.profile?.avatar_url,
          designation: m?.profile?.designation,
          industry: m?.profile?.industry,
          location: m?.profile?.location,
          skills: m?.skills,
          interests: m?.interests,
          businessStage: m?.business_stage,
          matchScore: m?.score
        }));

      return topMembers;
    } catch (error) {
      console.error('Error fetching recommended members:', error);
      return [];
    }
  },

  // Get recommended businesses based on industry and category
  async getRecommendedBusinesses(limit = 5) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      
      // Return empty array if user is not authenticated instead of throwing error
      if (!user) {
        return [];
      }

      // Get current user's profile
      const { data: currentProfile } = await supabase?.from('profiles')?.select('industry')?.eq('id', user?.id)?.single();

      if (!currentProfile) return [];

      // Get businesses in related industries
      const { data: businesses, error } = await supabase?.from('businesses')?.select(`
          *,
          owner:owner_id(id, full_name, avatar_url)
        `)?.eq('status', 'active')?.limit(limit);

      if (error) throw error;

      return businesses?.map(business => ({
        id: business?.id,
        name: business?.name,
        logoUrl: business?.logo_url,
        description: business?.description,
        category: business?.category,
        city: business?.city,
        country: business?.country,
        isVerified: business?.is_verified,
        foundedYear: business?.founded_year,
        owner: business?.owner ? {
          id: business?.owner?.id,
          fullName: business?.owner?.full_name,
          avatarUrl: business?.owner?.avatar_url
        } : null
      })) || [];
    } catch (error) {
      console.error('Error fetching recommended businesses:', error);
      return [];
    }
  },

  // Get recommended events based on interests and past attendance
  async getRecommendedEvents(limit = 5) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      
      // Return empty array if user is not authenticated instead of throwing error
      if (!user) {
        return [];
      }

      // Get current user's interests
      const { data: currentMember } = await supabase?.from('members')?.select('interests')?.eq('profile_id', user?.id)?.single();

      // Get upcoming events
      const { data: events, error } = await supabase?.from('events')?.select(`
          *,
          host:host_id(id, full_name, avatar_url)
        `)?.eq('is_published', true)?.gte('start_date', new Date()?.toISOString())?.order('start_date', { ascending: true })?.limit(limit);

      if (error) throw error;

      return events?.map(event => ({
        id: event?.id,
        title: event?.title,
        description: event?.description,
        bannerImageUrl: event?.banner_image_url,
        category: event?.category,
        eventType: event?.event_type,
        startDate: event?.start_date,
        endDate: event?.end_date,
        location: event?.location,
        city: event?.city,
        maxAttendees: event?.max_attendees,
        currentAttendees: event?.current_attendees,
        host: event?.host ? {
          id: event?.host?.id,
          fullName: event?.host?.full_name,
          avatarUrl: event?.host?.avatar_url
        } : null
      })) || [];
    } catch (error) {
      console.error('Error fetching recommended events:', error);
      return [];
    }
  },

  // Get connection suggestions (members to connect with)
  async getConnectionSuggestions(limit = 5) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      
      // Return empty array if user is not authenticated instead of throwing error
      if (!user) {
        return [];
      }

      // Get existing connections
      const { data: existingConnections } = await supabase?.from('connections')?.select('requester_id, receiver_id')?.or(`requester_id.eq.${user?.id},receiver_id.eq.${user?.id}`);

      const connectedIds = new Set();
      existingConnections?.forEach(conn => {
        connectedIds?.add(conn?.requester_id);
        connectedIds?.add(conn?.receiver_id);
      });

      // Get members not yet connected
      const { data: members, error } = await supabase?.from('members')?.select(`
          *,
          profile:profile_id(id, full_name, avatar_url, designation, location)
        `)?.neq('profile_id', user?.id)?.limit(20);

      if (error) throw error;

      const suggestions = members
        ?.filter(m => !connectedIds?.has(m?.profile?.id))
        ?.slice(0, limit)
        ?.map(m => ({
          id: m?.profile?.id,
          fullName: m?.profile?.full_name,
          avatarUrl: m?.profile?.avatar_url,
          designation: m?.profile?.designation,
          location: m?.profile?.location,
          skills: m?.skills,
          connectionsCount: m?.connections_count
        })) || [];

      return suggestions;
    } catch (error) {
      console.error('Error fetching connection suggestions:', error);
      return [];
    }
  }
};