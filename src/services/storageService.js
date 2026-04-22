import { supabase } from '../lib/supabase';

/**
 * Storage Service for handling all file upload/download operations
 * Supports both public and private buckets with proper signed URLs
 */

class StorageService {
  /**
   * Upload file to specified bucket
   * @param {File} file - File object to upload
   * @param {string} bucketName - Name of the storage bucket
   * @param {string} userId - User ID for file path organization
   * @param {string} folder - Optional folder path within bucket
   * @returns {Promise<{path: string, error: Error|null}>}
   */
  async uploadFile(file, bucketName, userId, folder = '') {
    try {
      const fileExt = file?.name?.split('.')?.pop();
      const fileName = `${Date.now()}-${Math.random()?.toString(36)?.substring(7)}.${fileExt}`;
      const filePath = folder ? `${userId}/${folder}/${fileName}` : `${userId}/${fileName}`;

      const { data, error } = await supabase?.storage?.from(bucketName)?.upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      return { path: data?.path, error: null };
    } catch (error) {
      console.error('Upload error:', error);
      return { path: null, error };
    }
  }

  /**
   * Get signed URL for private bucket files
   * @param {string} bucketName - Name of the storage bucket
   * @param {string} filePath - Full path to the file
   * @param {number} expiresIn - URL expiration time in seconds (default: 1 hour)
   * @returns {Promise<{url: string|null, error: Error|null}>}
   */
  async getSignedUrl(bucketName, filePath, expiresIn = 3600) {
    try {
      const { data, error } = await supabase?.storage?.from(bucketName)?.createSignedUrl(filePath, expiresIn);

      if (error) throw error;

      return { url: data?.signedUrl, error: null };
    } catch (error) {
      // Only log errors that aren't "Object not found" since those are handled gracefully
      if (!error?.message?.includes('Object not found')) {
        console.error('Get signed URL error:', error);
      }
      return { url: null, error };
    }
  }

  /**
   * Get public URL for public bucket files
   * @param {string} bucketName - Name of the storage bucket
   * @param {string} filePath - Full path to the file
   * @returns {string|null}
   */
  getPublicUrl(bucketName, filePath) {
    try {
      const { data } = supabase?.storage?.from(bucketName)?.getPublicUrl(filePath);

      return data?.publicUrl || null;
    } catch (error) {
      console.error('Get public URL error:', error);
      return null;
    }
  }

  /**
   * Delete file from bucket
   * @param {string} bucketName - Name of the storage bucket
   * @param {string} filePath - Full path to the file
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async deleteFile(bucketName, filePath) {
    try {
      const { error } = await supabase?.storage?.from(bucketName)?.remove([filePath]);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Delete file error:', error);
      return { success: false, error };
    }
  }

  /**
   * List files in a user's folder
   * @param {string} bucketName - Name of the storage bucket
   * @param {string} folderPath - Path to the folder
   * @returns {Promise<{files: Array, error: Error|null}>}
   */
  async listFiles(bucketName, folderPath) {
    try {
      const { data, error } = await supabase?.storage?.from(bucketName)?.list(folderPath, {
          sortBy: { column: 'created_at', order: 'desc' }
        });

      if (error) throw error;

      return { files: data || [], error: null };
    } catch (error) {
      console.error('List files error:', error);
      return { files: [], error };
    }
  }

  /**
   * Upload avatar (public bucket for cross-user visibility)
   * @param {File} file - Avatar file
   * @param {string} userId - User ID
   * @returns {Promise<{path: string, url: string, error: Error|null}>}
   */
  async uploadAvatar(file, userId) {
    // Delete old avatar first
    const { files } = await this.listFiles('avatars', userId);
    if (files?.length > 0) {
      await this.deleteFile('avatars', `${userId}/${files?.[0]?.name}`);
    }

    const { path, error } = await this.uploadFile(file, 'avatars', userId);
    if (error) return { path: null, url: null, error };

    // Return public URL for cross-user visibility
    const url = this.getPublicUrl('avatars', path);
    return { path, url, error: null };
  }

  /**
   * Get avatar URL (public URL for cross-user visibility)
   * @param {string} filePath - Avatar file path
   * @returns {string|null}
   */
  getAvatarUrl(filePath) {
    if (!filePath) return null;

    try {
      // If already a full URL (starts with http:// or https://), return as-is
      if (filePath?.startsWith('http://') || filePath?.startsWith('https://')) {
        return filePath;
      }

      // Otherwise, it's a relative path - use public URL instead of signed URL for cross-user visibility
      return this.getPublicUrl('avatars', filePath);
    } catch (error) {
      console.error('Get avatar URL error:', error);
      return null;
    }
  }

  /**
   * Upload message attachment (private bucket)
   * @param {File} file - Attachment file
   * @param {string} userId - User ID
   * @returns {Promise<{path: string, url: string, error: Error|null}>}
   */
  async uploadMessageAttachment(file, userId) {
    const { path, error } = await this.uploadFile(file, 'message-attachments', userId);
    if (error) return { path: null, url: null, error };

    const { url } = await this.getSignedUrl('message-attachments', path, 604800); // 7 days
    return { path, url, error: null };
  }

  /**
   * Upload hero banner (public bucket)
   * @param {File} file - Banner file
   * @param {string} userId - Admin user ID
   * @returns {Promise<{path: string, url: string, error: Error|null}>}
   */
  async uploadHeroBanner(file, userId) {
    const { path, error } = await this.uploadFile(file, 'hero-banners', userId, 'banners');
    if (error) return { path: null, url: null, error };

    const url = this.getPublicUrl('hero-banners', path);
    return { path, url, error: null };
  }

  /**
   * Upload blog featured image (public bucket)
   * @param {File} file - Blog image file
   * @param {string} userId - Author user ID
   * @returns {Promise<{path: string, url: string, error: Error|null}>}
   */
  async uploadBlogImage(file, userId) {
    const { path, error } = await this.uploadFile(file, 'blog-images', userId, 'featured');
    if (error) return { path: null, url: null, error };

    const url = this.getPublicUrl('blog-images', path);
    return { path, url, error: null };
  }

  /**
   * Upload event banner (public bucket)
   * @param {File} file - Event banner file
   * @param {string} userId - Host user ID
   * @returns {Promise<{path: string, url: string, error: Error|null}>}
   */
  async uploadEventBanner(file, userId) {
    const { path, error } = await this.uploadFile(file, 'event-banners', userId, 'banners');
    if (error) return { path: null, url: null, error };

    const url = this.getPublicUrl('event-banners', path);
    return { path, url, error: null };
  }

  /**
   * Upload business logo (public bucket)
   * @param {File} file - Logo file
   * @param {string} userId - Business owner user ID
   * @returns {Promise<{path: string, url: string, error: Error|null}>}
   */
  async uploadBusinessLogo(file, userId) {
    const { path, error } = await this.uploadFile(file, 'business-logos', userId);
    if (error) return { path: null, url: null, error };

    const url = this.getPublicUrl('business-logos', path);
    return { path, url, error: null };
  }

  /**
   * Get file size in human-readable format
   * @param {number} bytes - File size in bytes
   * @returns {string}
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes?.[i];
  }

  /**
   * Validate file type
   * @param {File} file - File to validate
   * @param {Array<string>} allowedTypes - Allowed MIME types
   * @returns {{valid: boolean, error: string|null}}
   */
  validateFileType(file, allowedTypes) {
    if (!allowedTypes?.includes(file?.type)) {
      return {
        valid: false,
        error: `File type ${file?.type} is not allowed. Allowed types: ${allowedTypes?.join(', ')}`
      };
    }
    return { valid: true, error: null };
  }

  /**
   * Validate file size
   * @param {File} file - File to validate
   * @param {number} maxSize - Maximum file size in bytes
   * @returns {{valid: boolean, error: string|null}}
   */
  validateFileSize(file, maxSize) {
    if (file?.size > maxSize) {
      return {
        valid: false,
        error: `File size ${this.formatFileSize(file?.size)} exceeds maximum allowed size of ${this.formatFileSize(maxSize)}`
      };
    }
    return { valid: true, error: null };
  }
}

const storageService = new StorageService();
export default storageService;
export { storageService };