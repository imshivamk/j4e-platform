import React, { useState, useRef } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { profileService } from '../../../services/profileService';
import { storageService } from '../../../services/storageService';
import { supabase } from '../../../lib/supabase';

const EditProfileModal = ({ isOpen, onClose, memberData, onSave }) => {
  const [formData, setFormData] = useState({
    fullName: memberData?.name || '',
    bio: memberData?.about || '',
    location: memberData?.location || '',
    designation: memberData?.currentRole || '',
    avatarUrl: memberData?.profileImage || ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(memberData?.profileImage || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e?.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e?.target?.files?.[0];
    if (file) {
      // Validate file type
      if (!file?.type?.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file?.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let avatarPath = formData?.avatarUrl;

      // Upload new image if selected
      if (imageFile) {
        const { data: { user } } = await supabase?.auth?.getUser();
        if (!user) throw new Error('User not authenticated');

        const uploadResult = await storageService?.uploadAvatar(imageFile, user?.id);
        if (uploadResult?.error) {
          throw new Error('Failed to upload image: ' + uploadResult.error.message);
        }
        
        // Verify the upload was successful and we have a valid path
        if (!uploadResult?.path) {
          throw new Error('Upload succeeded but no file path returned');
        }
        
        // Store the file path (public URL will be generated when displaying)
        avatarPath = uploadResult?.path;
      }

      // Update profile
      const updates = {
        fullName: formData?.fullName,
        bio: formData?.bio,
        location: formData?.location,
        designation: formData?.designation,
        avatarUrl: avatarPath
      };

      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      await profileService?.updateMemberProfile(user?.id, updates);

      // Fetch fresh profile data to get the updated avatar URL
      const refreshedProfile = await profileService?.getMemberProfile(user?.id);
      let displayUrl = refreshedProfile?.avatarUrl || avatarPath;

      // Notify parent component
      onSave({
        name: formData?.fullName,
        about: formData?.bio,
        location: formData?.location,
        currentRole: formData?.designation,
        title: formData?.designation,
        profileImage: displayUrl
      });

      onClose();
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err?.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
              {error}
            </div>
          )}

          {/* Profile Image */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Profile Image
            </label>
            <div className="flex items-center gap-4">
              <img
                src={imagePreview || 'https://via.placeholder.com/150'}
                alt="Profile preview"
                className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
              />
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef?.current?.click()}
                  disabled={loading}
                >
                  <Upload size={16} className="mr-2" />
                  Upload New Image
                </Button>
                <p className="text-xs text-gray-500 mt-2">Max size: 5MB. Formats: JPG, PNG, GIF</p>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
              Full Name *
            </label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              value={formData?.fullName}
              onChange={handleInputChange}
              required
              disabled={loading}
              placeholder="Enter your full name"
            />
          </div>

          {/* Profession/Designation */}
          <div className="space-y-2">
            <label htmlFor="designation" className="block text-sm font-medium text-gray-700">
              Profession/Designation
            </label>
            <Input
              id="designation"
              name="designation"
              type="text"
              value={formData?.designation}
              onChange={handleInputChange}
              disabled={loading}
              placeholder="e.g., Software Engineer, Business Owner"
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label htmlFor="location" className="block text-sm font-medium text-gray-700">
              Location
            </label>
            <Input
              id="location"
              name="location"
              type="text"
              value={formData?.location}
              onChange={handleInputChange}
              disabled={loading}
              placeholder="e.g., New York, USA"
            />
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              value={formData?.bio}
              onChange={handleInputChange}
              disabled={loading}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Tell us about yourself..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;