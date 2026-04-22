import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

import Select from '../../../components/ui/Select';

const CollaborationModal = ({ isOpen, onClose, memberName, onSubmit }) => {
  const [formData, setFormData] = useState({
    type: '',
    message: '',
    availability: ''
  });

  const collaborationTypes = [
    { value: 'cofounder', label: 'Co-founder Partnership' },
    { value: 'mentor', label: 'Mentorship' },
    { value: 'investor', label: 'Investment Opportunity' },
    { value: 'partner', label: 'Business Partnership' },
    { value: 'advisor', label: 'Advisory Role' }
  ];

  const availabilityOptions = [
    { value: 'immediate', label: 'Immediate' },
    { value: 'within-month', label: 'Within a month' },
    { value: 'within-quarter', label: 'Within 3 months' },
    { value: 'flexible', label: 'Flexible timeline' }
  ];

  const handleSubmit = (e) => {
    e?.preventDefault();
    onSubmit(formData);
    setFormData({ type: '', message: '', availability: '' });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-background rounded-lg shadow-modal w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-background border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="Handshake" size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">
              Send Collaboration Request
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-lg transition-smooth"
            aria-label="Close modal"
          >
            <Icon name="X" size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-foreground">
              Sending collaboration request to <span className="font-semibold">{memberName}</span>
            </p>
          </div>

          <Select
            label="Collaboration Type"
            required
            options={collaborationTypes}
            value={formData?.type}
            onChange={(value) => setFormData({ ...formData, type: value })}
            placeholder="Select collaboration type"
          />

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Message <span className="text-error">*</span>
            </label>
            <textarea
              required
              value={formData?.message}
              onChange={(e) => setFormData({ ...formData, message: e?.target?.value })}
              placeholder="Describe your collaboration proposal..."
              rows={5}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-smooth resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Minimum 50 characters
            </p>
          </div>

          <Select
            label="Availability"
            required
            options={availabilityOptions}
            value={formData?.availability}
            onChange={(value) => setFormData({ ...formData, availability: value })}
            placeholder="Select your availability"
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              fullWidth
              iconName="Send"
            >
              Send Request
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CollaborationModal;