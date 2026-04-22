import React, { useState } from 'react';
import { X, Calendar, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const EventManagementModal = ({ 
  isOpen, 
  onClose, 
  event, 
  onCancel, 
  onReschedule,
  isProcessing 
}) => {
  const [activeTab, setActiveTab] = useState('cancel');
  const [cancellationReason, setCancellationReason] = useState('');
  const [rescheduleData, setRescheduleData] = useState({
    newStartDate: '',
    newEndDate: '',
    newLocation: '',
    rescheduleReason: ''
  });
  const [validationError, setValidationError] = useState('');

  if (!isOpen) return null;

  const handleCancelSubmit = async () => {
    if (!cancellationReason?.trim()) {
      setValidationError('Please provide a cancellation reason');
      return;
    }

    setValidationError('');
    await onCancel(cancellationReason);
  };

  const handleRescheduleSubmit = async () => {
    const { newStartDate, newEndDate, rescheduleReason } = rescheduleData;

    if (!newStartDate || !newEndDate) {
      setValidationError('Please provide new event dates');
      return;
    }

    if (new Date(newStartDate) >= new Date(newEndDate)) {
      setValidationError('End date must be after start date');
      return;
    }

    if (!rescheduleReason?.trim()) {
      setValidationError('Please provide a reason for rescheduling');
      return;
    }

    setValidationError('');
    await onReschedule(rescheduleData);
  };

  const handleInputChange = (field, value) => {
    setRescheduleData(prev => ({ ...prev, [field]: value }));
    setValidationError('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            Manage Event
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isProcessing}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('cancel')}
            className={`flex-1 px-6 py-4 font-semibold transition-colors ${
              activeTab === 'cancel' ?'text-red-600 border-b-2 border-red-600' :'text-gray-600 hover:text-gray-900'
            }`}
            disabled={isProcessing}
          >
            Cancel Event
          </button>
          <button
            onClick={() => setActiveTab('reschedule')}
            className={`flex-1 px-6 py-4 font-semibold transition-colors ${
              activeTab === 'reschedule' ?'text-blue-600 border-b-2 border-blue-600' :'text-gray-600 hover:text-gray-900'
            }`}
            disabled={isProcessing}
          >
            Reschedule Event
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Current Event Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">{event?.title}</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>
                  {new Date(event?.start_date)?.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{event?.location}</span>
              </div>
            </div>
          </div>

          {/* Validation Error */}
          {validationError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{validationError}</p>
            </div>
          )}

          {/* Cancel Tab */}
          {activeTab === 'cancel' && (
            <div className="space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-800">
                    <p className="font-semibold mb-1">Warning: This action cannot be undone</p>
                    <p>All registered attendees will be notified via email about the cancellation.</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Cancellation Reason <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => {
                    setCancellationReason(e?.target?.value);
                    setValidationError('');
                  }}
                  placeholder="Please provide a reason for cancelling this event..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  rows={4}
                  disabled={isProcessing}
                />
                <p className="text-xs text-gray-500 mt-1">
                  This reason will be included in the notification email to attendees
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1"
                  disabled={isProcessing}
                >
                  Keep Event
                </Button>
                <Button
                  onClick={handleCancelSubmit}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                  disabled={isProcessing || !cancellationReason?.trim()}
                >
                  {isProcessing ? 'Cancelling...' : 'Cancel Event'}
                </Button>
              </div>
            </div>
          )}

          {/* Reschedule Tab */}
          {activeTab === 'reschedule' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-1">Attendees will be notified</p>
                    <p>All registered attendees will receive an email about the new date and location.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    New Start Date & Time <span className="text-red-600">*</span>
                  </label>
                  <Input
                    type="datetime-local"
                    value={rescheduleData?.newStartDate}
                    onChange={(e) => handleInputChange('newStartDate', e?.target?.value)}
                    disabled={isProcessing}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    New End Date & Time <span className="text-red-600">*</span>
                  </label>
                  <Input
                    type="datetime-local"
                    value={rescheduleData?.newEndDate}
                    onChange={(e) => handleInputChange('newEndDate', e?.target?.value)}
                    disabled={isProcessing}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  New Location (Optional)
                </label>
                <Input
                  type="text"
                  value={rescheduleData?.newLocation}
                  onChange={(e) => handleInputChange('newLocation', e?.target?.value)}
                  placeholder="Enter new location if changed..."
                  disabled={isProcessing}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leave empty to keep the current location
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reason for Rescheduling <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={rescheduleData?.rescheduleReason}
                  onChange={(e) => handleInputChange('rescheduleReason', e?.target?.value)}
                  placeholder="Please provide a reason for rescheduling this event..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={4}
                  disabled={isProcessing}
                />
                <p className="text-xs text-gray-500 mt-1">
                  This reason will be included in the notification email to attendees
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1"
                  disabled={isProcessing}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleRescheduleSubmit}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Rescheduling...' : 'Reschedule Event'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventManagementModal;