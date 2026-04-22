import React, { useState, useEffect } from 'react';
import { X, Loader2, CheckCircle, AlertCircle, CreditCard, Banknote, Smartphone } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { useAuth } from '../../../context/AuthContext';
import { rsvpService } from '../../../services/rsvpService';
import Icon from '../../../components/AppIcon';


function RSVPModal({ event, onClose, onSuccess }) {
  const { user, profile } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    paymentMethod: 'cash_on_event'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  // Auto-fill user data
  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        fullName: profile?.fullName || '',
        email: profile?.email || user?.email || '',
        phone: profile?.phone || ''
      }));
    }
  }, [profile, user]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePaymentMethodChange = (method) => {
    if (method !== 'cash_on_event') {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 3000);
      return;
    }
    setFormData(prev => ({ ...prev, paymentMethod: method }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    // Validation
    if (!formData?.fullName || !formData?.email || !formData?.phone) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData?.paymentMethod !== 'cash_on_event') {
      setError('Please select Cash on Event as payment method');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await rsvpService?.createRSVP(event?.id, formData);

      if (result?.alreadyRegistered) {
        setError(result?.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      
      // Close modal and refresh data after 2 seconds
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Error submitting RSVP:', err);
      setError(err?.message || 'Failed to submit RSVP');
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'cash_on_event', label: 'Cash on Event', icon: Banknote, enabled: true },
    { id: 'upi', label: 'UPI', icon: Smartphone, enabled: false },
    { id: 'credit_card', label: 'Credit Card', icon: CreditCard, enabled: false },
    { id: 'debit_card', label: 'Debit Card', icon: CreditCard, enabled: false },
    { id: 'net_banking', label: 'Net Banking', icon: CreditCard, enabled: false }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">RSVP for Event</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={loading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Success State */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Registration Successful!</span>
            </div>
            <p className="text-green-700 mt-2">You are registered. Please pay at the event.</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Error</span>
            </div>
            <p className="text-red-600 mt-1">{error}</p>
          </div>
        )}

        {/* Event Info */}
        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <h3 className="font-medium text-gray-900">{event?.title}</h3>
          <p className="text-sm text-gray-600 mt-1">
            {new Date(event?.startDate)?.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
          </p>
        </div>

        {/* Form */}
        {!success && (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Full Name */}
              <Input
                label="Full Name"
                value={formData?.fullName}
                onChange={(e) => handleInputChange('fullName', e?.target?.value)}
                placeholder="Enter your full name"
                required
                disabled={loading}
              />

              {/* Email (read-only) */}
              <Input
                label="Email"
                value={formData?.email}
                placeholder="Your email"
                required
                disabled
                className="bg-gray-100 cursor-not-allowed"
              />

              {/* Phone Number */}
              <Input
                label="Phone Number"
                value={formData?.phone}
                onChange={(e) => handleInputChange('phone', e?.target?.value)}
                placeholder="+1 (555) 000-0000"
                required
                disabled={loading}
              />

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {paymentMethods?.map((method) => {
                    const Icon = method?.icon;
                    return (
                      <div
                        key={method?.id}
                        className={`relative border rounded-lg p-3 cursor-pointer transition-colors ${
                          !method?.enabled
                            ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                            : formData?.paymentMethod === method?.id
                            ? 'border-blue-500 bg-blue-50' :'border-gray-300 hover:border-blue-300'
                        }`}
                        onClick={() => handlePaymentMethodChange(method?.id)}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method?.id}
                            checked={formData?.paymentMethod === method?.id}
                            onChange={() => handlePaymentMethodChange(method?.id)}
                            disabled={!method?.enabled || loading}
                            className="w-4 h-4 text-blue-600"
                          />
                          <Icon className="w-5 h-5 text-gray-600" />
                          <span className="font-medium text-gray-900">{method?.label}</span>
                          {!method?.enabled && (
                            <span className="ml-auto text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                              Coming Soon
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Tooltip for disabled methods */}
                {showTooltip && (
                  <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm text-yellow-800">
                      Online payment integration coming soon. Please select Cash on Event.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
              <Button
                type="submit"
                className="flex-1"
                disabled={loading || formData?.paymentMethod !== 'cash_on_event'}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  'Submit RSVP'
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default RSVPModal;