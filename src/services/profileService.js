import { supabase } from '../lib/supabase';
import { storageService } from './storageService';

const convertToCamelCase = (obj) => {
  if (!obj) return null;
  const camelObj = {};
  for (const key in obj) {
    const camelKey = key?.replace(/_([a-z])/g, (_, letter) => letter?.toUpperCase());
    camelObj[camelKey] = obj?.[key];
  }
  return camelObj;
};

export const profileService = {
  // Get member profile with extended information
  async getMemberProfile(profileId) {
    try {
      const { data: profile, error: profileError } = await supabase?.from('profiles')?.select('*')?.eq('id', profileId)?.maybeSingle();

      if (profileError) throw profileError;
      
      // If no profile found, return null instead of throwing error
      if (!profile) {
        return null;
      }

      const { data: member, error: memberError } = await supabase?.from('members')?.select('*')?.eq('profile_id', profileId)?.maybeSingle();

      // Member record is optional, don't throw error if not found
      if (memberError && memberError?.code !== 'PGRST116') throw memberError;

      // Get connection count
      const { count: connectionsCount } = await supabase?.from('connections')?.select('*', { count: 'exact', head: true })?.or(`requester_id.eq.${profileId},receiver_id.eq.${profileId}`)?.eq('status', 'accepted');

      // Get events attended
      const { count: eventsAttended } = await supabase?.from('event_rsvps')?.select('*', { count: 'exact', head: true })?.eq('user_id', profileId)?.in('status', ['registered', 'attended']);

      // Generate signed URL for avatar if it exists
      let avatarUrl = profile?.avatar_url;
      if (avatarUrl) {
        try {
          const signedUrl = await storageService?.getAvatarUrl(avatarUrl);
          avatarUrl = signedUrl || avatarUrl;
        } catch (error) {
          console.warn('Failed to generate signed URL for avatar, using fallback:', error);
          avatarUrl = null; // Use fallback placeholder in UI
        }
      }

      return {
        ...convertToCamelCase(profile),
        ...convertToCamelCase(member),
        avatarUrl: avatarUrl,
        connectionsCount: connectionsCount || 0,
        eventsAttended: eventsAttended || 0
      };
    } catch (error) {
      console.error('Error fetching member profile:', error);
      throw error;
    }
  },

  // Get business profile with extended information
  async getBusinessProfile(businessId) {
    try {
      const { data: business, error } = await supabase?.from('businesses')?.select(`
          *,
          owner:owner_id(id, full_name, avatar_url, designation)
        `)?.eq('id', businessId)?.single();

      if (error) throw error;

      // Generate signed URL for owner's avatar if it exists
      let ownerAvatarUrl = business?.owner?.avatar_url;
      if (ownerAvatarUrl) {
        try {
          const signedUrl = await storageService?.getAvatarUrl(ownerAvatarUrl);
          ownerAvatarUrl = signedUrl || null; // Use null as fallback instead of original
        } catch (error) {
          console.warn('Failed to generate signed URL for owner avatar:', error);
          ownerAvatarUrl = null; // Use null to trigger fallback image
        }
      } else {
        ownerAvatarUrl = null; // Explicitly set to null when avatar_url is missing
      }

      // Generate signed URL for business logo if it exists
      let logoUrl = business?.logo_url;
      if (logoUrl) {
        try {
          const signedUrl = await storageService?.getAvatarUrl(logoUrl);
          logoUrl = signedUrl || null; // Use null as fallback instead of original
        } catch (error) {
          console.warn('Failed to generate signed URL for business logo:', error);
          logoUrl = null; // Use null to trigger fallback image
        }
      } else {
        logoUrl = null; // Explicitly set to null when logo_url is missing
      }

      return {
        ...convertToCamelCase(business),
        logoUrl: logoUrl,
        owner: {
          ...convertToCamelCase(business?.owner),
          avatarUrl: ownerAvatarUrl
        }
      };
    } catch (error) {
      console.error('Error fetching business profile:', error);
      throw error;
    }
  },

  // Update member profile
  async updateMemberProfile(profileId, updates) {
    try {
      const profileUpdates = {};
      const memberUpdates = {};

      // Separate profile and member fields
      const profileFields = ['full_name', 'bio', 'designation', 'company', 'industry', 'location', 'phone', 'avatar_url', 'linkedin_url', 'twitter_url', 'facebook_url', 'website_url'];
      const memberFields = ['skills', 'interests', 'looking_for', 'business_stage'];

      Object.keys(updates)?.forEach(key => {
        const snakeKey = key?.replace(/[A-Z]/g, letter => `_${letter?.toLowerCase()}`);
        if (profileFields?.includes(snakeKey)) {
          profileUpdates[snakeKey] = updates?.[key];
        } else if (memberFields?.includes(snakeKey)) {
          memberUpdates[snakeKey] = updates?.[key];
        }
      });

      // Update profile if there are profile updates
      if (Object.keys(profileUpdates)?.length > 0) {
        const { error: profileError } = await supabase?.from('profiles')?.update(profileUpdates)?.eq('id', profileId);

        if (profileError) throw profileError;
      }

      // Update member if there are member updates
      if (Object.keys(memberUpdates)?.length > 0) {
        const { error: memberError } = await supabase?.from('members')?.update(memberUpdates)?.eq('profile_id', profileId);

        if (memberError) throw memberError;
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating member profile:', error);
      throw error;
    }
  },

  // Update business profile
  async updateBusinessProfile(businessId, updates) {
    try {
      const snakeUpdates = {};
      Object.keys(updates)?.forEach(key => {
        const snakeKey = key?.replace(/[A-Z]/g, letter => `_${letter?.toLowerCase()}`);
        snakeUpdates[snakeKey] = updates?.[key];
      });

      const { error } = await supabase?.from('businesses')?.update(snakeUpdates)?.eq('id', businessId);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error updating business profile:', error);
      throw error;
    }
  },

  // Get user's own businesses
  async getUserBusinesses(userId) {
    try {
      const { data, error } = await supabase?.from('businesses')?.select('*')?.eq('owner_id', userId)?.order('created_at', { ascending: false });

      if (error) throw error;

      return data?.map(business => convertToCamelCase(business)) || [];
    } catch (error) {
      console.error('Error fetching user businesses:', error);
      throw error;
    }
  },

  // Check connection status between two users
  async getConnectionStatus(otherUserId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) return null;

      const { data, error } = await supabase?.from('connections')?.select('*')?.or(`and(requester_id.eq.${user?.id},receiver_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},receiver_id.eq.${user?.id})`)?.single();

      if (error && error?.code !== 'PGRST116') throw error;
      
      return data ? convertToCamelCase(data) : null;
    } catch (error) {
      console.error('Error checking connection status:', error);
      return null;
    }
  }
};