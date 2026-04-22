import React, { useState, useRef } from 'react';
import { X, Upload, Loader2, Plus } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { profileService } from '../../../services/profileService';
import { storageService } from '../../../services/storageService';
import { supabase } from '../../../lib/supabase';

const EditProfileModal = ({ isOpen, onClose, userData, onSave }) => {
  const [formData, setFormData] = useState({
    fullName: userData?.name || '',
    designation: userData?.designation || '',
    company: userData?.company || '',
    location: userData?.location || '',
    industry: userData?.industry || '',
    bio: userData?.about || '',
    phone: userData?.phone || '',
    businessStage: userData?.businessStage || '',
    skills: userData?.skills || [],
    expertise: userData?.expertise || [],
    linkedinUrl: userData?.socialLinks?.linkedin || '',
    twitterUrl: userData?.socialLinks?.twitter || '',
    facebookUrl: userData?.socialLinks?.facebook || '',
    websiteUrl: userData?.socialLinks?.website || userData?.website || '',
    avatarUrl: userData?.profileImage || '',
    // Privacy settings
    phonePrivacy: userData?.privacy?.phone || 'members',
    locationPrivacy: userData?.privacy?.location || 'public',
    industryPrivacy: userData?.privacy?.industry || 'public',
    bioPrivacy: userData?.privacy?.bio || 'public'
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(userData?.profileImage || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newSkill, setNewSkill] = useState('');
  const [newExpertise, setNewExpertise] = useState('');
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

  const handleAddSkill = () => {
    if (newSkill?.trim() && !formData?.skills?.includes(newSkill?.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev?.skills, newSkill?.trim()]
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev?.skills?.filter(skill => skill !== skillToRemove)
    }));
  };

  const handleAddExpertise = () => {
    if (newExpertise?.trim() && !formData?.expertise?.includes(newExpertise?.trim())) {
      setFormData(prev => ({
        ...prev,
        expertise: [...prev?.expertise, newExpertise?.trim()]
      }));
      setNewExpertise('');
    }
  };

  const handleRemoveExpertise = (expertiseToRemove) => {
    setFormData(prev => ({
      ...prev,
      expertise: prev?.expertise?.filter(exp => exp !== expertiseToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let avatarUrl = formData?.avatarUrl;

      // Upload new image if selected
      if (imageFile) {
        const { data: { user } } = await supabase?.auth?.getUser();
        if (!user) throw new Error('User not authenticated');

        const uploadResult = await storageService?.uploadAvatar(imageFile, user?.id);
        if (uploadResult?.error) {
          throw new Error('Failed to upload image: ' + uploadResult.error.message);
        }
        // Store the file path (public URL will be generated when displaying)
        avatarUrl = uploadResult?.path;
      }

      // Prepare updates for both profiles and members tables
      const updates = {
        fullName: formData?.fullName,
        designation: formData?.designation,
        company: formData?.company,
        location: formData?.location,
        industry: formData?.industry,
        bio: formData?.bio,
        phone: formData?.phone,
        avatarUrl: avatarUrl,
        linkedinUrl: formData?.linkedinUrl,
        twitterUrl: formData?.twitterUrl,
        facebookUrl: formData?.facebookUrl,
        websiteUrl: formData?.websiteUrl,
        // Members table fields
        skills: formData?.skills,
        lookingFor: formData?.expertise, // Core Expertise maps to looking_for
        businessStage: formData?.businessStage,
        // Privacy settings stored as JSONB
        privacy: {
          phone: formData?.phonePrivacy,
          location: formData?.locationPrivacy,
          industry: formData?.industryPrivacy,
          bio: formData?.bioPrivacy
        }
      };

      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      await profileService?.updateMemberProfile(user?.id, updates);

      // Fetch fresh profile data to get the updated avatar URL
      const refreshedProfile = await profileService?.getMemberProfile(user?.id);
      let displayUrl = refreshedProfile?.avatarUrl || avatarUrl;

      // Notify parent component with updated data
      onSave({
        name: formData?.fullName,
        designation: formData?.designation,
        company: formData?.company,
        location: formData?.location,
        industry: formData?.industry,
        about: formData?.bio,
        phone: formData?.phone,
        profileImage: displayUrl,
        skills: formData?.skills,
        expertise: formData?.expertise,
        businessStage: formData?.businessStage,
        website: formData?.websiteUrl,
        socialLinks: {
          linkedin: formData?.linkedinUrl,
          twitter: formData?.twitterUrl,
          facebook: formData?.facebookUrl,
          website: formData?.websiteUrl
        },
        privacy: {
          phone: formData?.phonePrivacy,
          location: formData?.locationPrivacy,
          industry: formData?.industryPrivacy,
          bio: formData?.bioPrivacy
        }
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
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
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

          {/* Basic Information Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              {/* Company */}
              <div className="space-y-2">
                <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                  Company
                </label>
                <Input
                  id="company"
                  name="company"
                  type="text"
                  value={formData?.company}
                  onChange={handleInputChange}
                  disabled={loading}
                  placeholder="Your company name"
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                  Location
                </label>
                <div className="flex gap-2">
                  <Input
                    id="location"
                    name="location"
                    type="text"
                    value={formData?.location}
                    onChange={handleInputChange}
                    disabled={loading}
                    placeholder="e.g., San Francisco, CA"
                    className="flex-1"
                  />
                  <select
                    name="locationPrivacy"
                    value={formData?.locationPrivacy}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                    title="Who can see your location"
                  >
                    <option value="public">Public</option>
                    <option value="members">Members only</option>
                  </select>
                </div>
              </div>

              {/* Industry */}
              <div className="space-y-2">
                <label htmlFor="industry" className="block text-sm font-medium text-gray-700">
                  Industry
                </label>
                <div className="flex gap-2">
                  <Input
                    id="industry"
                    name="industry"
                    type="text"
                    value={formData?.industry}
                    onChange={handleInputChange}
                    disabled={loading}
                    placeholder="e.g., Technology & SaaS"
                    className="flex-1"
                  />
                  <select
                    name="industryPrivacy"
                    value={formData?.industryPrivacy}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                    title="Who can see your industry"
                  >
                    <option value="public">Public</option>
                    <option value="members">Members only</option>
                  </select>
                </div>
              </div>

              {/* Business Stage */}
              <div className="space-y-2">
                <label htmlFor="businessStage" className="block text-sm font-medium text-gray-700">
                  Business Stage
                </label>
                <select
                  id="businessStage"
                  name="businessStage"
                  value={formData?.businessStage}
                  onChange={handleInputChange}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select business stage</option>
                  <option value="Idea Stage">Idea Stage</option>
                  <option value="Startup">Startup</option>
                  <option value="Growth Stage">Growth Stage</option>
                  <option value="Established">Established</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone
                </label>
                <div className="flex gap-2">
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData?.phone}
                    onChange={handleInputChange}
                    disabled={loading}
                    placeholder="+1 (555) 123-4567"
                    className="flex-1"
                  />
                  <select
                    name="phonePrivacy"
                    value={formData?.phonePrivacy}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                    title="Who can see your phone number"
                  >
                    <option value="public">Public</option>
                    <option value="members">Members only</option>
                    <option value="private">Only me</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                About / Bio
              </label>
              <select
                name="bioPrivacy"
                value={formData?.bioPrivacy}
                onChange={handleInputChange}
                disabled={loading}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                title="Who can see your bio"
              >
                <option value="public">Public</option>
                <option value="members">Members only</option>
              </select>
            </div>
            <textarea
              id="bio"
              name="bio"
              value={formData?.bio}
              onChange={handleInputChange}
              disabled={loading}
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Tell us about yourself..."
            />
          </div>

          {/* Skills & Expertise Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills & Expertise</h3>
            
            {/* Skills */}
            <div className="space-y-2 mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Skills
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e?.target?.value)}
                  onKeyPress={(e) => {
                    if (e?.key === 'Enter') {
                      e?.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  disabled={loading}
                  placeholder="Add a skill (e.g., Business Strategy)"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleAddSkill}
                  disabled={loading || !newSkill?.trim()}
                  variant="outline"
                >
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData?.skills?.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      disabled={loading}
                      className="hover:text-blue-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Core Expertise */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Core Expertise
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={newExpertise}
                  onChange={(e) => setNewExpertise(e?.target?.value)}
                  onKeyPress={(e) => {
                    if (e?.key === 'Enter') {
                      e?.preventDefault();
                      handleAddExpertise();
                    }
                  }}
                  disabled={loading}
                  placeholder="Add expertise (e.g., B2B SaaS)"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleAddExpertise}
                  disabled={loading || !newExpertise?.trim()}
                  variant="outline"
                >
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {formData?.expertise?.map((exp, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                  >
                    {exp}
                    <button
                      type="button"
                      onClick={() => handleRemoveExpertise(exp)}
                      disabled={loading}
                      className="hover:text-purple-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Social Links Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* LinkedIn */}
              <div className="space-y-2">
                <label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700">
                  LinkedIn URL
                </label>
                <Input
                  id="linkedinUrl"
                  name="linkedinUrl"
                  type="url"
                  value={formData?.linkedinUrl}
                  onChange={handleInputChange}
                  disabled={loading}
                  placeholder="https://linkedin.com/in/yourprofile"
                />
              </div>

              {/* Twitter */}
              <div className="space-y-2">
                <label htmlFor="twitterUrl" className="block text-sm font-medium text-gray-700">
                  Twitter URL
                </label>
                <Input
                  id="twitterUrl"
                  name="twitterUrl"
                  type="url"
                  value={formData?.twitterUrl}
                  onChange={handleInputChange}
                  disabled={loading}
                  placeholder="https://twitter.com/yourhandle"
                />
              </div>

              {/* Facebook */}
              <div className="space-y-2">
                <label htmlFor="facebookUrl" className="block text-sm font-medium text-gray-700">
                  Facebook URL
                </label>
                <Input
                  id="facebookUrl"
                  name="facebookUrl"
                  type="url"
                  value={formData?.facebookUrl}
                  onChange={handleInputChange}
                  disabled={loading}
                  placeholder="https://facebook.com/yourprofile"
                />
              </div>

              {/* Website */}
              <div className="space-y-2">
                <label htmlFor="websiteUrl" className="block text-sm font-medium text-gray-700">
                  Website URL
                </label>
                <Input
                  id="websiteUrl"
                  name="websiteUrl"
                  type="url"
                  value={formData?.websiteUrl}
                  onChange={handleInputChange}
                  disabled={loading}
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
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