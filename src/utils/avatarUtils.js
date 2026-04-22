import { supabase } from '../lib/supabase';

/**
 * Normalizes avatar URL to ensure it's always a full public URL
 * @param {string} avatarUrl - Avatar URL from database (can be relative path or full URL)
 * @returns {string|null} - Full public URL or null
 */
export const normalizeAvatarUrl = (avatarUrl) => {
  if (!avatarUrl) return null;

  // If already a full URL (starts with http:// or https://), return as-is
  if (avatarUrl?.startsWith('http://') || avatarUrl?.startsWith('https://')) {
    return avatarUrl;
  }

  // Otherwise, it's a relative path - construct full public URL
  try {
    const { data } = supabase?.storage?.from('avatars')?.getPublicUrl(avatarUrl);
    return data?.publicUrl || null;
  } catch (error) {
    console.error('Error normalizing avatar URL:', error);
    return null;
  }
};

/**
 * Normalizes profile data to ensure avatar URLs are full public URLs
 * @param {Object} profile - Profile object with avatar_url or avatarUrl field
 * @returns {Object} - Profile with normalized avatarUrl
 */
export const normalizeProfileAvatar = (profile) => {
  if (!profile) return profile;

  const avatarUrl = profile?.avatar_url || profile?.avatarUrl;
  const normalizedUrl = normalizeAvatarUrl(avatarUrl);

  return {
    ...profile,
    avatarUrl: normalizedUrl
  };
};
