import { supabase } from '../lib/supabase';

/**
 * Member Service - Handles all member and business directory operations
 * Converts between snake_case (database) and camelCase (React)
 */

export const memberService = {
  /**
   * Fetch all members with their profile data and pagination
   * @param {Object} filters - Optional filters (industry, location, stage, skills, availability)
   * @param {Object} pagination - Pagination options (limit, offset)
   * @returns {Promise<Object>} Object with members array and total count
   */
  async getAllMembers(filters = {}, pagination = {}) {
    try {
      const { limit = 50, offset = 0 } = pagination;
      
      // Get current user to derive connection states
      const { data: { user } } = await supabase?.auth?.getUser();
      const currentUserId = user?.id;
      
      // Query profiles table directly to get ALL registered users
      let query = supabase?.from('profiles')?.select(`
          id,
          full_name,
          email,
          avatar_url,
          bio,
          company,
          designation,
          industry,
          location,
          linkedin_url,
          twitter_url,
          facebook_url,
          website_url,
          is_active,
          member_since,
          members:members!profile_id (
            id,
            business_stage,
            interests,
            skills,
            looking_for,
            connections_count,
            events_attended
          )
        `, { count: 'exact' })
        ?.eq('is_active', true)
        ?.order('member_since', { ascending: false });

      // Apply filters - only if not 'all'
      if (filters?.industry && filters?.industry !== 'all') {
        query = query?.eq('industry', filters?.industry);
      }
      if (filters?.location && filters?.location !== 'all') {
        query = query?.ilike('location', `%${filters?.location}%`);
      }

      // Apply pagination
      query = query?.range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      // Handle query errors gracefully - return empty array instead of throwing
      if (error) {
        console.error('Error fetching members:', error);
        return {
          members: [],
          total: 0
        };
      }

      // Safely handle null or undefined data
      if (!data || !Array.isArray(data)) {
        return {
          members: [],
          total: 0
        };
      }

      // Fetch connection states for current user if authenticated
      let connectionStates = {};
      if (currentUserId) {
        try {
          const { data: connections, error: connError } = await supabase
            ?.from('connections')
            ?.select('requester_id, receiver_id, status')
            ?.or(`requester_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`);
          
          // Safely handle connection query errors
          if (!connError && connections && Array.isArray(connections)) {
            connections?.forEach(conn => {
              const otherUserId = conn?.requester_id === currentUserId 
                ? conn?.receiver_id 
                : conn?.requester_id;
              const isRequester = conn?.requester_id === currentUserId;
              
              // Derive 4-state model from current user's perspective
              let connectionState = 'not_connected';
              
              if (conn?.status === 'accepted') {
                connectionState = 'connected';
              } else if (conn?.status === 'pending') {
                // Distinguish between request_sent and request_received
                connectionState = isRequester ? 'request_sent' : 'request_received';
              } else if (conn?.status === 'rejected') {
                // Rejected connections revert to not_connected
                connectionState = 'not_connected';
              }
              
              connectionStates[otherUserId] = {
                state: connectionState,
                connectionId: conn?.id || null,
                isRequester: isRequester
              };
            });
          }
        } catch (connError) {
          // Silently fail - connection state will default to 'none'
          console.error('Error fetching connection states:', connError);
        }
      }

      // Convert to camelCase and flatten structure
      const members = data
        ?.map(profile => {
          // Safely handle members data - it might be null, undefined, empty array, or object
          const memberData = Array.isArray(profile?.members) 
            ? profile?.members?.[0] 
            : profile?.members;
          
          // Derive connection state for this user
          const connectionInfo = connectionStates?.[profile?.id];
          let connectionState = currentUserId === profile?.id 
            ? 'self' : (connectionInfo?.state ||'not_connected');
          
          return {
            id: profile?.id,
            profileId: profile?.id,
            businessStage: memberData?.business_stage || 'Not specified',
            connectionsCount: memberData?.connections_count || 0,
            eventsAttended: memberData?.events_attended || 0,
            interests: Array.isArray(memberData?.interests) ? memberData?.interests : [],
            lookingFor: Array.isArray(memberData?.looking_for) ? memberData?.looking_for : [],
            skills: Array.isArray(memberData?.skills) ? memberData?.skills : [],
            connectionState: connectionState,
            connectionId: connectionInfo?.connectionId,
            isRequester: connectionInfo?.isRequester,
            profile: {
              id: profile?.id,
              fullName: profile?.full_name || 'Unknown User',
              email: profile?.email || '',
              avatarUrl: profile?.avatar_url || '',
              bio: profile?.bio || '',
              company: profile?.company || '',
              designation: profile?.designation || '',
              industry: profile?.industry || '',
              location: profile?.location || '',
              linkedinUrl: profile?.linkedin_url || '',
              twitterUrl: profile?.twitter_url || '',
              facebookUrl: profile?.facebook_url || '',
              websiteUrl: profile?.website_url || '',
              isActive: profile?.is_active ?? true,
              memberSince: profile?.member_since || new Date()?.toISOString()
            }
          };
        })
        ?.filter(member => {
          // Filter out current user
          if (currentUserId && member?.id === currentUserId) {
            return false;
          }
          // Show users ONLY when connection state = not_connected
          if (member?.connectionState !== 'not_connected') {
            return false;
          }

          // Client-side filtering for fields not in database query
          
          // Business Stage filter
          if (filters?.businessStage && filters?.businessStage !== 'all') {
            if (member?.businessStage?.toLowerCase() !== filters?.businessStage?.toLowerCase()) {
              return false;
            }
          }

          // Skills filter (OR logic - match ANY selected skill)
          if (filters?.skills && Array.isArray(filters?.skills) && filters?.skills?.length > 0) {
            const memberSkills = member?.skills?.map(s => s?.toLowerCase()) || [];
            const hasMatchingSkill = filters?.skills?.some(filterSkill => 
              memberSkills?.includes(filterSkill?.toLowerCase())
            );
            if (!hasMatchingSkill) {
              return false;
            }
          }

          // Member Since filter (year-based)
          if (filters?.memberSince && filters?.memberSince !== 'all') {
            const memberYear = new Date(member?.profile?.memberSince)?.getFullYear();
            const filterYear = parseInt(filters?.memberSince);
            
            if (filters?.memberSince === '2020') {
              // "2020 and earlier"
              if (memberYear > 2020) {
                return false;
              }
            } else {
              if (memberYear !== filterYear) {
                return false;
              }
            }
          }

          // Turnover Range filter (would need business data - skip for now as it's in members table)
          // Years of Service filter (calculate from member_since)
          if (filters?.yearsInService && filters?.yearsInService !== 'all') {
            const memberSinceDate = new Date(member?.profile?.memberSince);
            const yearsOfService = (new Date() - memberSinceDate) / (1000 * 60 * 60 * 24 * 365);
            
            const [min, max] = filters?.yearsInService?.split('-')?.map(v => v?.replace('+', ''));
            const minYears = parseInt(min) || 0;
            const maxYears = max ? parseInt(max) : Infinity;
            
            if (yearsOfService < minYears || yearsOfService > maxYears) {
              return false;
            }
          }

          // Employee Count filter (would need business data - not available in members)
          // Availability filter (not in current schema - would need to add)

          return true;
        }) || [];

      return {
        members,
        total: members?.length || 0
      };
    } catch (error) {
      // Top-level error handler - never throw, always return valid response
      console.error('Error in getAllMembers:', error);
      return {
        members: [],
        total: 0
      };
    }
  },

  /**
   * Get all businesses with optional filters
   * @param {Object} filters - Optional filters (category, location)
   * @param {Object} pagination - Pagination options (limit, offset)
   * @returns {Promise<Object>} Object with businesses array and total count
   */
  async getAllBusinesses(filters = {}, pagination = {}) {
    try {
      const { limit = 50, offset = 0 } = pagination;
      
      let query = supabase?.from('businesses')?.select(`
          *,
          owner:owner_id (
            id,
            full_name,
            avatar_url,
            designation
          )
        `, { count: 'exact' })
        ?.eq('status', 'active')
        ?.order('created_at', { ascending: false });

      // Apply filters
      if (filters?.category && filters?.category !== 'all') {
        query = query?.eq('category', filters?.category);
      }
      if (filters?.location && filters?.location !== 'all') {
        query = query?.ilike('city', `%${filters?.location}%`);
      }

      // Apply pagination
      query = query?.range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      if (error) {
        console.error('Error fetching businesses:', error);
        return {
          businesses: [],
          total: 0
        };
      }

      if (!data || !Array.isArray(data)) {
        return {
          businesses: [],
          total: 0
        };
      }

      // Convert to camelCase
      const businesses = data?.map(business => ({
        id: business?.id,
        name: business?.name,
        description: business?.description,
        category: business?.category,
        industry: business?.category,
        logo: business?.logo_url,
        logoUrl: business?.logo_url,
        logoAlt: `${business?.name} logo`,
        coverImage: business?.cover_image_url || '',
        coverImageAlt: `${business?.name} cover image`,
        city: business?.city,
        location: business?.city && business?.state ? `${business?.city}, ${business?.state}` : business?.city || 'Location not specified',
        state: business?.state,
        website: business?.website,
        foundedYear: business?.founded_year,
        employeeCount: business?.employees_count ? `${business?.employees_count}+` : 'Not disclosed',
        isVerified: business?.is_verified || false,
        owner: {
          id: business?.owner?.id,
          fullName: business?.owner?.full_name,
          avatarUrl: business?.owner?.avatar_url,
          designation: business?.owner?.designation
        }
      })) || [];

      return {
        businesses,
        total: count || 0
      };
    } catch (error) {
      console.error('Error in getAllBusinesses:', error);
      return {
        businesses: [],
        total: 0
      };
    }
  },

  /**
   * Get member by ID with full profile details
   * @param {string} memberId - Member/Profile ID
   * @returns {Promise<Object>} Member details
   */
  async getMemberById(memberId) {
    try {
      const { data, error } = await supabase?.from('profiles')?.select(`
          id,
          full_name,
          email,
          avatar_url,
          bio,
          company,
          designation,
          industry,
          location,
          linkedin_url,
          twitter_url,
          facebook_url,
          website_url,
          is_active,
          member_since,
          members:members!profile_id (
            id,
            business_stage,
            interests,
            skills,
            looking_for,
            connections_count,
            events_attended
          )
        `)?.eq('id', memberId)?.single();
      
      if (error) throw error;
      if (!data) throw new Error('Member not found');

      const memberData = Array.isArray(data?.members) ? data?.members?.[0] : data?.members;
      
      return {
        id: data?.id,
        profileId: data?.id,
        businessStage: memberData?.business_stage || 'Not specified',
        connectionsCount: memberData?.connections_count || 0,
        eventsAttended: memberData?.events_attended || 0,
        interests: memberData?.interests || [],
        lookingFor: memberData?.looking_for || [],
        skills: memberData?.skills || [],
        profile: {
          id: data?.id,
          fullName: data?.full_name,
          email: data?.email,
          avatarUrl: data?.avatar_url,
          bio: data?.bio,
          company: data?.company,
          designation: data?.designation,
          industry: data?.industry,
          location: data?.location,
          linkedinUrl: data?.linkedin_url,
          twitterUrl: data?.twitter_url,
          facebookUrl: data?.facebook_url,
          websiteUrl: data?.website_url,
          isActive: data?.is_active,
          memberSince: data?.member_since
        }
      };
    } catch (error) {
      console.error('Error fetching member by ID:', error);
      throw error;
    }
  },

  /**
   * Search members by name or company
   * @param {string} searchTerm - Search term
   * @returns {Promise<Array>} Array of matching members
   */
  async searchMembers(searchTerm) {
    try {
      // Get current user to derive connection states
      const { data: { user } } = await supabase?.auth?.getUser();
      const currentUserId = user?.id;

      // Query profiles table directly (same as getAllMembers)
      const { data, error } = await supabase?.from('profiles')?.select(`
          id,
          full_name,
          email,
          avatar_url,
          bio,
          company,
          designation,
          industry,
          location,
          linkedin_url,
          twitter_url,
          facebook_url,
          website_url,
          is_active,
          member_since,
          members:members!profile_id (
            id,
            business_stage,
            interests,
            skills,
            looking_for,
            connections_count,
            events_attended
          )
        `)
        ?.eq('is_active', true)
        ?.or(`full_name.ilike.%${searchTerm}%,company.ilike.%${searchTerm}%`)
        ?.order('member_since', { ascending: false });
      
      if (error) {
        console.error('Error searching members:', error);
        return [];
      }

      if (!data || !Array.isArray(data)) {
        return [];
      }

      // Fetch connection states for current user if authenticated
      let connectionStates = {};
      if (currentUserId) {
        try {
          const { data: connections, error: connError } = await supabase
            ?.from('connections')
            ?.select('requester_id, receiver_id, status')
            ?.or(`requester_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`);
          
          if (!connError && connections && Array.isArray(connections)) {
            connections?.forEach(conn => {
              const otherUserId = conn?.requester_id === currentUserId 
                ? conn?.receiver_id 
                : conn?.requester_id;
              const isRequester = conn?.requester_id === currentUserId;
              
              let connectionState = 'not_connected';
              
              if (conn?.status === 'accepted') {
                connectionState = 'connected';
              } else if (conn?.status === 'pending') {
                connectionState = isRequester ? 'request_sent' : 'request_received';
              } else if (conn?.status === 'rejected') {
                connectionState = 'not_connected';
              }
              
              connectionStates[otherUserId] = {
                state: connectionState,
                connectionId: conn?.id || null,
                isRequester: isRequester
              };
            });
          }
        } catch (connError) {
          console.error('Error fetching connection states:', connError);
        }
      }

      // Convert to camelCase and flatten structure (same as getAllMembers)
      return data
        ?.map(profile => {
          const memberData = Array.isArray(profile?.members) 
            ? profile?.members?.[0] 
            : profile?.members;
          
          const connectionInfo = connectionStates?.[profile?.id];
          let connectionState = currentUserId === profile?.id 
            ? 'self' : (connectionInfo?.state || 'not_connected');
          
          return {
            id: profile?.id,
            profileId: profile?.id,
            businessStage: memberData?.business_stage || 'Not specified',
            connectionsCount: memberData?.connections_count || 0,
            eventsAttended: memberData?.events_attended || 0,
            interests: Array.isArray(memberData?.interests) ? memberData?.interests : [],
            lookingFor: Array.isArray(memberData?.looking_for) ? memberData?.looking_for : [],
            skills: Array.isArray(memberData?.skills) ? memberData?.skills : [],
            connectionState: connectionState,
            connectionId: connectionInfo?.connectionId,
            isRequester: connectionInfo?.isRequester,
            profile: {
              id: profile?.id,
              fullName: profile?.full_name || 'Unknown User',
              email: profile?.email || '',
              avatarUrl: profile?.avatar_url || '',
              bio: profile?.bio || '',
              company: profile?.company || '',
              designation: profile?.designation || '',
              industry: profile?.industry || '',
              location: profile?.location || '',
              linkedinUrl: profile?.linkedin_url || '',
              twitterUrl: profile?.twitter_url || '',
              facebookUrl: profile?.facebook_url || '',
              websiteUrl: profile?.website_url || '',
              isActive: profile?.is_active ?? true,
              memberSince: profile?.member_since || new Date()?.toISOString()
            }
          };
        })
        ?.filter(member => {
          // Filter out current user
          if (currentUserId && member?.id === currentUserId) {
            return false;
          }
          // Show users ONLY when connection state = not_connected
          return member?.connectionState === 'not_connected';
        }) || [];
    } catch (error) {
      console.error('Error searching members:', error);
      throw error;
    }
  },

  /**
   * Search businesses by name or category
   * @param {string} searchTerm - Search term
   * @returns {Promise<Array>} Array of matching businesses
   */
  async searchBusinesses(searchTerm) {
    try {
      const { data, error } = await supabase?.from('businesses')?.select(`
          *,
          owner:owner_id (
            id,
            full_name,
            avatar_url,
            designation
          )
        `)?.or(`name.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)?.eq('status', 'active');
      
      if (error) {
        console.error('Error searching businesses:', error);
        return [];
      }

      return data?.map(business => ({
        id: business?.id,
        name: business?.name,
        description: business?.description,
        category: business?.category,
        industry: business?.category,
        logo: business?.logo_url,
        logoUrl: business?.logo_url,
        logoAlt: `${business?.name} logo`,
        coverImage: business?.cover_image_url || '',
        coverImageAlt: `${business?.name} cover image`,
        city: business?.city,
        location: business?.city && business?.state ? `${business?.city}, ${business?.state}` : business?.city || 'Location not specified',
        state: business?.state,
        website: business?.website,
        foundedYear: business?.founded_year,
        employeeCount: business?.employees_count ? `${business?.employees_count}+` : 'Not disclosed',
        isVerified: business?.is_verified || false,
        owner: {
          id: business?.owner?.id,
          fullName: business?.owner?.full_name,
          avatarUrl: business?.owner?.avatar_url,
          designation: business?.owner?.designation
        }
      })) || [];
    } catch (error) {
      console.error('Error searching businesses:', error);
      return [];
    }
  }
};