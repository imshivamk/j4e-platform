import React, { useState } from 'react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const EventInformationStep = ({ formData, errors, touched, onChange, onBannerUpload, isUploading, setErrorRef }) => {
  const [newAgendaItem, setNewAgendaItem] = useState({ time: '', title: '' });
  const [newSpeaker, setNewSpeaker] = useState({ name: '', designation: '', bio: '' });
  const [tagInput, setTagInput] = useState('');

  const handleAddAgendaItem = () => {
    if (newAgendaItem?.time && newAgendaItem?.title) {
      onChange('agenda', [...formData?.agenda, { ...newAgendaItem, id: Date.now() }]);
      setNewAgendaItem({ time: '', title: '' });
    }
  };

  const handleRemoveAgendaItem = (id) => {
    onChange('agenda', formData?.agenda?.filter(item => item?.id !== id));
  };

  const handleAddSpeaker = () => {
    if (newSpeaker?.name && newSpeaker?.designation) {
      onChange('speakers', [...formData?.speakers, { ...newSpeaker, id: Date.now() }]);
      setNewSpeaker({ name: '', designation: '', bio: '' });
    }
  };

  const handleRemoveSpeaker = (id) => {
    onChange('speakers', formData?.speakers?.filter(speaker => speaker?.id !== id));
  };

  const handleAddTag = () => {
    if (tagInput?.trim() && !formData?.tags?.includes(tagInput?.trim())) {
      onChange('tags', [...formData?.tags, tagInput?.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    onChange('tags', formData?.tags?.filter(t => t !== tag));
  };

  const handleKeyPress = (e, action) => {
    if (e?.key === 'Enter') {
      e?.preventDefault();
      action();
    }
  };

  const handleBannerChange = (e) => {
    const file = e?.target?.files?.[0];
    if (file) {
      if (file?.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
      }
      onBannerUpload(file);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">Event Information</h2>
        <p className="text-sm text-muted-foreground">
          Add detailed information and media for your event
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Description <span className="text-destructive">*</span>
        </label>
        <textarea
          ref={(ref) => setErrorRef?.('description', ref)}
          className={`
            w-full px-3 py-2 rounded-lg border transition-colors
            focus:outline-none focus:ring-2 focus:ring-ring
            ${touched?.description && errors?.description
              ? 'border-destructive' :'border-input'
            }
          `}
          rows={6}
          placeholder="Describe your event, what attendees will learn, and why they should attend..."
          value={formData?.description}
          onChange={(e) => onChange('description', e?.target?.value)}
        />
        {touched?.description && errors?.description && (
          <p className="text-xs text-destructive mt-1">{errors?.description}</p>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {formData?.description?.length}/1000 characters (minimum 50)
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Event Banner Image
        </label>
        <div className="space-y-3">
          {formData?.bannerPreview ? (
            <div className="relative">
              <img
                src={formData?.bannerPreview}
                alt="Event banner preview"
                className="w-full h-48 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  onChange('bannerImage', null);
                  onChange('bannerPreview', null);
                }}
                className="absolute top-2 right-2 p-2 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90">
                <Icon name="X" size={16} />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Icon name={isUploading ? 'Loader2' : 'Upload'} size={32} className={`text-muted-foreground mb-3 ${isUploading ? 'animate-spin' : ''}`} />
                <p className="mb-2 text-sm text-muted-foreground">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleBannerChange}
                disabled={isUploading}
              />
            </label>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Event Agenda
        </label>
        <div className="space-y-3">
          {formData?.agenda?.map((item) => (
            <div key={item?.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <Icon name="Clock" size={18} className="text-primary mt-1 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{item?.time}</p>
                <p className="text-sm text-muted-foreground">{item?.title}</p>
              </div>
              <button
                onClick={() => handleRemoveAgendaItem(item?.id)}
                className="text-muted-foreground hover:text-destructive transition-colors">
                <Icon name="Trash2" size={16} />
              </button>
            </div>
          ))}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              type="time"
              placeholder="Time"
              value={newAgendaItem?.time}
              onChange={(e) => setNewAgendaItem({ ...newAgendaItem, time: e?.target?.value })}
            />
            <Input
              placeholder="Agenda item title"
              value={newAgendaItem?.title}
              onChange={(e) => setNewAgendaItem({ ...newAgendaItem, title: e?.target?.value })}
              onKeyPress={(e) => handleKeyPress(e, handleAddAgendaItem)}
              className="md:col-span-2"
            />
          </div>
          <Button
            variant="outline"
            onClick={handleAddAgendaItem}
            iconName="Plus"
            iconPosition="left"
            disabled={!newAgendaItem?.time || !newAgendaItem?.title}
            className="w-full">
            Add Agenda Item
          </Button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Speakers
        </label>
        <div className="space-y-3">
          {formData?.speakers?.map((speaker) => (
            <div key={speaker?.id} className="flex items-start gap-3 p-4 border border-border rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-foreground">{speaker?.name}</p>
                <p className="text-sm text-muted-foreground">{speaker?.designation}</p>
                {speaker?.bio && (
                  <p className="text-sm text-muted-foreground mt-1">{speaker?.bio}</p>
                )}
              </div>
              <button
                onClick={() => handleRemoveSpeaker(speaker?.id)}
                className="text-muted-foreground hover:text-destructive transition-colors">
                <Icon name="Trash2" size={16} />
              </button>
            </div>
          ))}
          
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <Input
              placeholder="Speaker name"
              value={newSpeaker?.name}
              onChange={(e) => setNewSpeaker({ ...newSpeaker, name: e?.target?.value })}
            />
            <Input
              placeholder="Designation/Title"
              value={newSpeaker?.designation}
              onChange={(e) => setNewSpeaker({ ...newSpeaker, designation: e?.target?.value })}
            />
            <Input
              placeholder="Brief bio (optional)"
              value={newSpeaker?.bio}
              onChange={(e) => setNewSpeaker({ ...newSpeaker, bio: e?.target?.value })}
            />
            <Button
              variant="outline"
              onClick={handleAddSpeaker}
              iconName="Plus"
              iconPosition="left"
              disabled={!newSpeaker?.name || !newSpeaker?.designation}
              className="w-full">
              Add Speaker
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          ref={(ref) => setErrorRef?.('maxAttendees', ref)}
          type="number"
          label="Maximum Attendees"
          placeholder="Leave empty for unlimited"
          value={formData?.maxAttendees}
          onChange={(e) => onChange('maxAttendees', e?.target?.value)}
          error={touched?.maxAttendees && errors?.maxAttendees}
          min="1"
        />
        <Input
          type="datetime-local"
          label="Registration Deadline"
          value={formData?.registrationDeadline}
          onChange={(e) => onChange('registrationDeadline', e?.target?.value)}
          min={new Date()?.toISOString()?.slice(0, 16)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Tags
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {formData?.tags?.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="hover:text-primary/80">
                <Icon name="X" size={14} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Add a tag"
            value={tagInput}
            onChange={(e) => setTagInput(e?.target?.value)}
            onKeyPress={(e) => handleKeyPress(e, handleAddTag)}
          />
          <Button
            variant="outline"
            onClick={handleAddTag}
            disabled={!tagInput?.trim()}
            iconName="Plus">
            Add
          </Button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Event Policies
        </label>
        <textarea
          className="w-full px-3 py-2 rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-ring"
          rows={3}
          placeholder="Terms and conditions, dress code, photography policy, etc."
          value={formData?.policies}
          onChange={(e) => onChange('policies', e?.target?.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Refund Policy
        </label>
        <textarea
          className="w-full px-3 py-2 rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-ring"
          rows={3}
          placeholder="Refund terms for cancellations"
          value={formData?.refundPolicy}
          onChange={(e) => onChange('refundPolicy', e?.target?.value)}
        />
      </div>
    </div>
  );
};

export default EventInformationStep;