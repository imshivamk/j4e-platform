import React, { useState, useEffect } from 'react';
import { heroBannerService } from '../../../services/heroBannerService';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  EyeOff, 
  ArrowUp, 
  ArrowDown, 
  Save,
  X,
  AlertCircle,
  Image as ImageIcon
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

export default function HeroBannerManagement() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    imageAlt: '',
    ctaText: '',
    ctaAction: '',
    status: 'draft',
    startDate: '',
    endDate: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const data = await heroBannerService?.getAllBanners();
      setBanners(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching banners:', err);
      setError('Failed to load banners. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData?.title?.trim()) errors.title = 'Title is required';
    if (!formData?.description?.trim()) errors.description = 'Description is required';
    if (!formData?.imageUrl?.trim()) errors.imageUrl = 'Image URL is required';
    if (!formData?.imageAlt?.trim()) errors.imageAlt = 'Image alt text is required';
    if (!formData?.ctaText?.trim()) errors.ctaText = 'CTA text is required';
    if (!formData?.ctaAction?.trim()) errors.ctaAction = 'CTA action is required';
    return errors;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors)?.length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      if (editingBanner) {
        await heroBannerService?.updateBanner(editingBanner?.id, formData);
      } else {
        await heroBannerService?.createBanner(formData);
      }
      await fetchBanners();
      resetForm();
      setShowForm(false);
    } catch (err) {
      console.error('Error saving banner:', err);
      alert('Failed to save banner. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner?.title,
      description: banner?.description,
      imageUrl: banner?.imageUrl,
      imageAlt: banner?.imageAlt,
      ctaText: banner?.ctaText,
      ctaAction: banner?.ctaAction,
      status: banner?.status,
      startDate: banner?.startDate ? banner?.startDate?.split('T')?.[0] : '',
      endDate: banner?.endDate ? banner?.endDate?.split('T')?.[0] : ''
    });
    setShowForm(true);
  };

  const handleDelete = async (bannerId) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;

    try {
      await heroBannerService?.deleteBanner(bannerId);
      await fetchBanners();
    } catch (err) {
      console.error('Error deleting banner:', err);
      alert('Failed to delete banner. Please try again.');
    }
  };

  const handleToggleStatus = async (banner) => {
    try {
      const newStatus = banner?.status === 'active' ? 'inactive' : 'active';
      await heroBannerService?.updateBannerStatus(banner?.id, newStatus);
      await fetchBanners();
    } catch (err) {
      console.error('Error toggling banner status:', err);
      alert('Failed to update banner status. Please try again.');
    }
  };

  const handleReorder = async (bannerId, direction) => {
    const currentIndex = banners?.findIndex(b => b?.id === bannerId);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === banners?.length - 1)
    ) {
      return;
    }

    const newBanners = [...banners];
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    [newBanners[currentIndex], newBanners[targetIndex]] = [newBanners?.[targetIndex], newBanners?.[currentIndex]];

    // Update display orders
    const updates = newBanners?.map((banner, index) => ({
      id: banner?.id,
      displayOrder: index
    }));

    try {
      await heroBannerService?.reorderBanners(updates);
      await fetchBanners();
    } catch (err) {
      console.error('Error reordering banners:', err);
      alert('Failed to reorder banners. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      imageUrl: '',
      imageAlt: '',
      ctaText: '',
      ctaAction: '',
      status: 'draft',
      startDate: '',
      endDate: ''
    });
    setFormErrors({});
    setEditingBanner(null);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors?.[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Hero Banners</h2>
          <p className="text-sm text-gray-600 mt-1">Manage homepage carousel banners</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-5 h-5 mr-2" />
            Add New Banner
          </Button>
        )}
      </div>
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
          <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-red-800">Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}
      {/* Banner Form */}
      {showForm && (
        <div className="mb-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingBanner ? 'Edit Banner' : 'Create New Banner'}
            </h3>
            <button
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Banner Title"
                  value={formData?.title}
                  onChange={(e) => handleInputChange('title', e?.target?.value)}
                  error={formErrors?.title}
                  placeholder="Enter banner title"
                  required
                />
              </div>

              <div>
                <Select
                  label="Status"
                  value={formData?.status}
                  onChange={(e) => handleInputChange('status', e?.target?.value)}
                  options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                    { value: 'scheduled', label: 'Scheduled' }
                  ]}
                />
              </div>
            </div>

            <div>
              <Input
                label="Description"
                value={formData?.description}
                onChange={(e) => handleInputChange('description', e?.target?.value)}
                error={formErrors?.description}
                placeholder="Enter banner description"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Image URL"
                  value={formData?.imageUrl}
                  onChange={(e) => handleInputChange('imageUrl', e?.target?.value)}
                  error={formErrors?.imageUrl}
                  placeholder="https://example.com/image.jpg"
                  required
                />
              </div>

              <div>
                <Input
                  label="Image Alt Text"
                  value={formData?.imageAlt}
                  onChange={(e) => handleInputChange('imageAlt', e?.target?.value)}
                  error={formErrors?.imageAlt}
                  placeholder="Describe the image for accessibility"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  label="CTA Button Text"
                  value={formData?.ctaText}
                  onChange={(e) => handleInputChange('ctaText', e?.target?.value)}
                  error={formErrors?.ctaText}
                  placeholder="e.g., Join Network"
                  required
                />
              </div>

              <div>
                <Input
                  label="CTA Action (URL or Route)"
                  value={formData?.ctaAction}
                  onChange={(e) => handleInputChange('ctaAction', e?.target?.value)}
                  error={formErrors?.ctaAction}
                  placeholder="e.g., /authentication or https://..."
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  type="date"
                  label="Start Date (Optional)"
                  value={formData?.startDate}
                  onChange={(e) => handleInputChange('startDate', e?.target?.value)}
                />
              </div>

              <div>
                <Input
                  type="date"
                  label="End Date (Optional)"
                  value={formData?.endDate}
                  onChange={(e) => handleInputChange('endDate', e?.target?.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    {editingBanner ? 'Update Banner' : 'Create Banner'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
      {/* Banners List */}
      <div className="space-y-4">
        {banners?.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No banners yet. Create your first banner!</p>
          </div>
        ) : (
          banners?.map((banner, index) => (
            <div
              key={banner?.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Banner Image Preview */}
                <div className="flex-shrink-0 w-48 h-28 bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={banner?.imageUrl}
                    alt={banner?.imageAlt}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x200?text=Banner+Image';
                    }}
                  />
                </div>

                {/* Banner Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{banner?.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{banner?.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${
                          banner?.status === 'active' ?'bg-green-100 text-green-700'
                            : banner?.status === 'scheduled' ?'bg-blue-100 text-blue-700'
                            : banner?.status === 'inactive' ?'bg-gray-100 text-gray-700' :'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {banner?.status?.charAt(0)?.toUpperCase() + banner?.status?.slice(1)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                    <span>Order: {index + 1}</span>
                    <span>CTA: {banner?.ctaText}</span>
                    <span>→ {banner?.ctaAction}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleReorder(banner?.id, 'up')}
                      disabled={index === 0}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleReorder(banner?.id, 'down')}
                      disabled={index === banners?.length - 1}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleToggleStatus(banner)}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                      title={banner?.status === 'active' ? 'Deactivate' : 'Activate'}
                    >
                      {banner?.status === 'active' ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleEdit(banner)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(banner?.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}