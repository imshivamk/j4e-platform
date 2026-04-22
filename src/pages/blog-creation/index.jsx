import React, { useState, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Save, Send, Image as ImageIcon, Loader2, AlertCircle, X, CheckCircle } from 'lucide-react';

function BlogCreation() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Business',
    tags: [],
    featuredImage: null,
    isPublished: false
  });

  const [tagInput, setTagInput] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [readTime, setReadTime] = useState(0);

  const categories = [
    'Business',
    'Networking',
    'Leadership',
    'Marketing',
    'Technology',
    'Finance',
    'Entrepreneurship',
    'Career Development'
  ];

  // Calculate word count and reading time
  const updateStats = (text) => {
    const words = text?.trim()?.split(/\s+/)?.filter(word => word?.length > 0)?.length;
    setWordCount(words);
    setReadTime(Math.ceil(words / 200)); // Average reading speed 200 words/min
  };

  const handleInputChange = (e) => {
    const { name, value } = e?.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'content') {
      updateStats(value);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;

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

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader?.result);
    };
    reader?.readAsDataURL(file);

    setFormData(prev => ({ ...prev, featuredImage: file }));
    setError('');
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, featuredImage: null }));
    setImagePreview('');
    if (fileInputRef?.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddTag = () => {
    if (tagInput?.trim() && !formData?.tags?.includes(tagInput?.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev?.tags, tagInput?.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev?.tags?.filter(tag => tag !== tagToRemove)
    }));
  };

  const generateSlug = (title) => {
    return title?.toLowerCase()?.replace(/[^\w\s-]/g, '')?.replace(/\s+/g, '-')?.replace(/-+/g, '-')?.trim();
  };

  const uploadFeaturedImage = async () => {
    if (!formData?.featuredImage) return null;

    try {
      const fileExt = formData?.featuredImage?.name?.split('.')?.pop();
      const fileName = `${Date.now()}-${Math.random()?.toString(36)?.substring(7)}.${fileExt}`;
      const filePath = `${user?.id}/${fileName}`;

      const { error: uploadError } = await supabase?.storage?.from('blog-images')?.upload(filePath, formData?.featuredImage);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase?.storage?.from('blog-images')?.getPublicUrl(filePath);

      return data?.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload featured image');
    }
  };

  const handleSaveDraft = async () => {
    try {
      setLoading(true);
      setError('');

      if (!formData?.title?.trim()) {
        throw new Error('Please enter a title for your article');
      }

      // Upload featured image if exists
      let featuredImageUrl = null;
      if (formData?.featuredImage) {
        featuredImageUrl = await uploadFeaturedImage();
      }

      const slug = generateSlug(formData?.title);

      const blogData = {
        title: formData?.title,
        slug: slug,
        excerpt: formData?.excerpt || formData?.content?.substring(0, 160),
        content: formData?.content,
        category: formData?.category,
        tags: formData?.tags,
        featured_image_url: featuredImageUrl,
        reading_time: readTime,
        author_id: user?.id,
        is_published: false
      };

      const { error: insertError } = await supabase?.from('blogs')?.insert(blogData);

      if (insertError) throw insertError;

      setSuccess('Draft saved successfully!');
      setTimeout(() => {
        navigate('/blogs');
      }, 1500);
    } catch (err) {
      console.error('Error saving draft:', err);
      setError(err?.message || 'Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      setLoading(true);
      setError('');

      // Validation
      if (!formData?.title?.trim()) {
        throw new Error('Please enter a title for your article');
      }
      if (!formData?.content?.trim()) {
        throw new Error('Please enter content for your article');
      }
      if (formData?.content?.length < 100) {
        throw new Error('Article content should be at least 100 characters');
      }

      // Upload featured image if exists
      let featuredImageUrl = null;
      if (formData?.featuredImage) {
        featuredImageUrl = await uploadFeaturedImage();
      }

      const slug = generateSlug(formData?.title);

      const blogData = {
        title: formData?.title,
        slug: slug,
        excerpt: formData?.excerpt || formData?.content?.substring(0, 160),
        content: formData?.content,
        category: formData?.category,
        tags: formData?.tags,
        featured_image_url: featuredImageUrl,
        reading_time: readTime,
        author_id: user?.id,
        is_published: true,
        published_at: new Date()?.toISOString()
      };

      const { error: insertError } = await supabase?.from('blogs')?.insert(blogData);

      if (insertError) throw insertError;

      setSuccess('Article published successfully!');
      setTimeout(() => {
        navigate('/blogs');
      }, 1500);
    } catch (err) {
      console.error('Error publishing article:', err);
      setError(err?.message || 'Failed to publish article');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Create Blog Article | J4E Network</title>
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <main className="max-w-5xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Write Article</h1>
            <p className="text-gray-600">Share your insights and expertise with the community</p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-green-800">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">{success}</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          )}

          {/* Form */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            {/* Title */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Article Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData?.title}
                onChange={handleInputChange}
                placeholder="Enter an engaging title for your article..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                maxLength={200}
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData?.title?.length}/200 characters
              </p>
            </div>

            {/* Category & Featured Image */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData?.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories?.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Featured Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Featured Image
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef?.current?.click()}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-5 h-5" />
                  <span>Upload Image</span>
                </button>
              </div>
            </div>

            {/* Image Preview */}
            {imagePreview && (
              <div className="mb-6 relative">
                <img
                  src={imagePreview}
                  alt="Featured preview"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Excerpt */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Excerpt (Optional)
              </label>
              <textarea
                name="excerpt"
                value={formData?.excerpt}
                onChange={handleInputChange}
                placeholder="Brief summary of your article (if left empty, will be auto-generated from content)..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
                maxLength={300}
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData?.excerpt?.length}/300 characters
              </p>
            </div>

            {/* Content Editor */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Article Content *
              </label>
              <textarea
                name="content"
                value={formData?.content}
                onChange={handleInputChange}
                placeholder="Write your article content here... Use markdown for formatting."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                rows={20}
              />
              <div className="flex items-center justify-between mt-2">
                <div className="flex gap-4 text-sm text-gray-600">
                  <span>{wordCount} words</span>
                  <span>•</span>
                  <span>{readTime} min read</span>
                  <span>•</span>
                  <span className={formData?.content?.length < 100 ? 'text-red-600 font-medium' : 'text-green-600'}>
                    {formData?.content?.length}/100 min characters
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  Markdown supported
                </p>
              </div>
              {formData?.content?.length > 0 && formData?.content?.length < 100 && (
                <p className="text-sm text-red-600 mt-1">
                  Content must be at least 100 characters to publish
                </p>
              )}
            </div>

            {/* Tags */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e?.target?.value)}
                  onKeyPress={(e) => e?.key === 'Enter' && (e?.preventDefault(), handleAddTag())}
                  placeholder="Add tags (press Enter)..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add
                </button>
              </div>
              {formData?.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData?.tags?.map(tag => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-blue-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/blogs')}
              disabled={loading}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveDraft}
              disabled={loading || !formData?.title?.trim()}
              className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Save Draft</span>
                </>
              )}
            </button>
            <button
              onClick={handlePublish}
              disabled={loading || !formData?.title?.trim() || !formData?.content?.trim() || formData?.content?.length < 100}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Publish Article</span>
                </>
              )}
            </button>
          </div>
        </main>
      </div>
    </>
  );
}

export default BlogCreation;