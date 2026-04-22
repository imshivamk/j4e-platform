import React from 'react';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const BasicDetailsStep = ({ formData, errors, touched, onChange, setErrorRef }) => {
  const eventTypeOptions = [
    { value: 'offline', label: 'In-Person' },
    { value: 'online', label: 'Virtual' },
    { value: 'hybrid', label: 'Hybrid' }
  ];

  const categoryOptions = [
    { value: 'Networking', label: 'Networking' },
    { value: 'Workshop', label: 'Workshop' },
    { value: 'Conference', label: 'Conference' },
    { value: 'Seminar', label: 'Seminar' },
    { value: 'Meetup', label: 'Meetup' },
    { value: 'Webinar', label: 'Webinar' }
  ];

  const showLocationFields = formData?.eventType === 'offline' || formData?.eventType === 'hybrid';
  const showOnlineFields = formData?.eventType === 'online' || formData?.eventType === 'hybrid';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">Basic Details</h2>
        <p className="text-sm text-muted-foreground">
          Essential information about your event
        </p>
      </div>

      <div>
        <Input
          ref={(ref) => setErrorRef?.('title', ref)}
          label="Event Title"
          placeholder="Enter event title"
          value={formData?.title}
          onChange={(e) => onChange('title', e?.target?.value)}
          error={touched?.title && errors?.title}
          required
          maxLength={100}
        />
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-muted-foreground">
            A clear, descriptive title helps attendees find your event
          </p>
          <p className="text-xs text-muted-foreground">
            {formData?.title?.length}/100
          </p>
        </div>
      </div>

      <Select
        label="Event Type"
        value={formData?.eventType}
        onChange={(value) => onChange('eventType', value)}
        options={eventTypeOptions}
        required
      />

      <Select
        label="Category"
        value={formData?.category}
        onChange={(value) => onChange('category', value)}
        options={categoryOptions}
        error={touched?.category && errors?.category}
        required
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            ref={(ref) => setErrorRef?.('startDate', ref)}
            type="date"
            label="Start Date"
            value={formData?.startDate}
            onChange={(e) => onChange('startDate', e?.target?.value)}
            error={touched?.startDate && errors?.startDate}
            required
            min={new Date()?.toISOString()?.split('T')?.[0]}
          />
        </div>
        <div>
          <Input
            ref={(ref) => setErrorRef?.('startTime', ref)}
            type="time"
            label="Start Time"
            value={formData?.startTime}
            onChange={(e) => onChange('startTime', e?.target?.value)}
            error={touched?.startTime && errors?.startTime}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            ref={(ref) => setErrorRef?.('endDate', ref)}
            type="date"
            label="End Date"
            value={formData?.endDate}
            onChange={(e) => onChange('endDate', e?.target?.value)}
            error={touched?.endDate && errors?.endDate}
            required
            min={formData?.startDate || new Date()?.toISOString()?.split('T')?.[0]}
          />
        </div>
        <div>
          <Input
            ref={(ref) => setErrorRef?.('endTime', ref)}
            type="time"
            label="End Time"
            value={formData?.endTime}
            onChange={(e) => onChange('endTime', e?.target?.value)}
            error={touched?.endTime && errors?.endTime}
            required
          />
        </div>
      </div>

      {showLocationFields && (
        <>
          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-2 mb-4">
              <Icon name="MapPin" size={20} className="text-primary" />
              <h3 className="text-lg font-medium text-foreground">Location Details</h3>
            </div>
            
            <div className="space-y-4">
              <Input
                label="Venue Name"
                placeholder="e.g., Convention Center Hall A"
                value={formData?.venueName}
                onChange={(e) => onChange('venueName', e?.target?.value)}
              />

              <Input
                ref={(ref) => setErrorRef?.('location', ref)}
                label="Location/Address"
                placeholder="Enter venue location"
                value={formData?.location}
                onChange={(e) => onChange('location', e?.target?.value)}
                error={touched?.location && errors?.location}
                required={showLocationFields}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  ref={(ref) => setErrorRef?.('city', ref)}
                  label="City"
                  placeholder="Enter city"
                  value={formData?.city}
                  onChange={(e) => onChange('city', e?.target?.value)}
                  error={touched?.city && errors?.city}
                  required={showLocationFields}
                />
                <Input
                  label="State/Province"
                  placeholder="Enter state"
                  value={formData?.state}
                  onChange={(e) => onChange('state', e?.target?.value)}
                />
              </div>

              <Input
                label="Country"
                placeholder="Enter country"
                value={formData?.country}
                onChange={(e) => onChange('country', e?.target?.value)}
              />

              <Input
                label="Full Address"
                placeholder="Complete address with postal code"
                value={formData?.address}
                onChange={(e) => onChange('address', e?.target?.value)}
              />
            </div>
          </div>
        </>
      )}

      {showOnlineFields && (
        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-2 mb-4">
            <Icon name="Video" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-foreground">Virtual Event Details</h3>
          </div>
          
          <Input
            ref={(ref) => setErrorRef?.('onlineLink', ref)}
            label="Online Meeting Link"
            placeholder="https://zoom.us/j/..."
            value={formData?.onlineLink}
            onChange={(e) => onChange('onlineLink', e?.target?.value)}
            error={touched?.onlineLink && errors?.onlineLink}
            required={showOnlineFields}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Provide Zoom, Google Meet, or other virtual meeting platform link
          </p>
        </div>
      )}
    </div>
  );
};

export default BasicDetailsStep;