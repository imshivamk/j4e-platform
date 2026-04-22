import { supabase } from '../lib/supabase';

export const authService = {
  /**
   * Sign up new user with profile data and OTP verification
   */
  async signUp(email, password, fullName, role = 'member', siteUrl = null) {
    try {
      // Use provided siteUrl or fallback to environment variable or current origin
      const redirectUrl = siteUrl || import.meta.env?.VITE_APP_URL || window.location?.origin;
      
      const { data, error } = await supabase?.auth?.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role
          },
          emailRedirectTo: `${redirectUrl}/login`
        }
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Sign in existing user
   */
  async signIn(email, password) {
    try {
      const { data, error } = await supabase?.auth?.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      // Update last login timestamp
      if (data?.user) {
        await supabase?.from('profiles')?.update({ last_login: new Date()?.toISOString() })?.eq('id', data?.user?.id);
      }

      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Sign out current user
   */
  async signOut() {
    try {
      const { error } = await supabase?.auth?.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Get current user session
   */
  async getSession() {
    try {
      const { data, error } = await supabase?.auth?.getSession();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get current user
   */
  async getUser() {
    try {
      const { data, error } = await supabase?.auth?.getUser();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get user profile with role
   */
  async getUserProfile(userId) {
    try {
      const { data, error } = await supabase?.from('profiles')?.select('*')?.eq('id', userId)?.single();

      if (error) throw error;
      
      // Convert snake_case to camelCase
      return {
        data: data ? {
          id: data?.id,
          email: data?.email,
          fullName: data?.full_name,
          role: data?.role,
          avatarUrl: data?.avatar_url,
          phone: data?.phone,
          location: data?.location,
          bio: data?.bio,
          industry: data?.industry,
          company: data?.company,
          designation: data?.designation,
          linkedinUrl: data?.linkedin_url,
          twitterUrl: data?.twitter_url,
          facebookUrl: data?.facebook_url,
          websiteUrl: data?.website_url,
          isActive: data?.is_active,
          emailVerified: data?.email_verified,
          memberSince: data?.member_since,
          lastLogin: data?.last_login,
          createdAt: data?.created_at,
          updatedAt: data?.updated_at
        } : null,
        error: null
      };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(userId, profileData) {
    try {
      // Convert camelCase to snake_case
      const dbData = {};
      if (profileData?.fullName !== undefined) dbData.full_name = profileData?.fullName;
      if (profileData?.avatarUrl !== undefined) dbData.avatar_url = profileData?.avatarUrl;
      if (profileData?.phone !== undefined) dbData.phone = profileData?.phone;
      if (profileData?.location !== undefined) dbData.location = profileData?.location;
      if (profileData?.bio !== undefined) dbData.bio = profileData?.bio;
      if (profileData?.industry !== undefined) dbData.industry = profileData?.industry;
      if (profileData?.company !== undefined) dbData.company = profileData?.company;
      if (profileData?.designation !== undefined) dbData.designation = profileData?.designation;
      if (profileData?.linkedinUrl !== undefined) dbData.linkedin_url = profileData?.linkedinUrl;
      if (profileData?.twitterUrl !== undefined) dbData.twitter_url = profileData?.twitterUrl;
      if (profileData?.facebookUrl !== undefined) dbData.facebook_url = profileData?.facebookUrl;
      if (profileData?.websiteUrl !== undefined) dbData.website_url = profileData?.websiteUrl;

      const { data, error } = await supabase?.from('profiles')?.update(dbData)?.eq('id', userId)?.select()?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Send password reset email
   */
  async resetPassword(email) {
    try {
      const { data, error } = await supabase?.auth?.resetPasswordForEmail(email, {
        redirectTo: `${window.location?.origin}/reset-password`
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update password
   */
  async updatePassword(newPassword) {
    try {
      const { data, error } = await supabase?.auth?.updateUser({
        password: newPassword
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
};