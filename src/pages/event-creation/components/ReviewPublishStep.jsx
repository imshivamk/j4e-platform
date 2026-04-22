import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Checkbox from '../../../components/ui/Checkbox';
import Icon from '../../../components/AppIcon';
import User from '../../../components/icons/User';
import Clock from '../../../components/icons/Clock';


const ReviewPublishStep = ({ formData, onChange, onEdit, onSuccess, user }) => {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const formatDate = (date, time) => {
    const dateObj = new Date(`${date}T${time}`);
    return dateObj?.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">Review & Publish</h2>
        <p className="text-sm text-muted-foreground">
          Review your event details before publishing
        </p>
      </div>
      {/* Event Summary */}
      <div className="bg-muted/50 rounded-lg p-6 space-y-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-foreground mb-2">{formData?.title}</h3>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                <Icon name={
                  formData?.eventType === 'online' ? 'Video' :
                  formData?.eventType === 'offline' ? 'MapPin' : 'Globe'
                } size={14} />
                {formData?.eventType === 'online' ? 'Virtual' :
                 formData?.eventType === 'offline' ? 'In-Person' : 'Hybrid'}
              </span>
              <span className="inline-flex items-center px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm">
                {formData?.category}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(1)}
            iconName="Edit2">
            Edit
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="flex items-start gap-3">
            <Icon name="Calendar" size={20} className="text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Start</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(formData?.startDate, formData?.startTime)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Icon name="Calendar" size={20} className="text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">End</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(formData?.endDate, formData?.endTime)}
              </p>
            </div>
          </div>
        </div>

        {(formData?.location || formData?.onlineLink) && (
          <div className="pt-4 border-t border-border">
            {formData?.location && (
              <div className="flex items-start gap-3 mb-3">
                <Icon name="MapPin" size={20} className="text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Location</p>
                  <p className="text-sm text-muted-foreground">{formData?.venueName || formData?.location}</p>
                  {formData?.city && formData?.state && (
                    <p className="text-sm text-muted-foreground">{formData?.city}, {formData?.state}</p>
                  )}
                </div>
              </div>
            )}
            {formData?.onlineLink && (
              <div className="flex items-start gap-3">
                <Icon name="Link" size={20} className="text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Online Link</p>
                  <a
                    href={formData?.onlineLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline break-all">
                    {formData?.onlineLink}
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Event Image */}
      {(formData?.imagePreview || formData?.imageUrl) && (
        <div className="mb-4">
          <img
            src={formData?.imagePreview || formData?.imageUrl}
            alt={formData?.title}
            className="w-full h-48 object-cover rounded-lg"
          />
        </div>
      )}
      {/* Event Details */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-semibold text-foreground">Event Details</h4>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(2)}
            iconName="Edit2">
            Edit
          </Button>
        </div>

        {formData?.bannerPreview && (
          <img
            src={formData?.bannerPreview}
            alt="Event banner"
            className="w-full h-64 object-cover rounded-lg"
          />
        )}

        <div>
          <p className="text-sm font-medium text-foreground mb-2">Description</p>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {formData?.description}
          </p>
        </div>

        {formData?.agenda?.length > 0 && (
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Agenda</p>
            <div className="space-y-2">
              {formData?.agenda?.map((item) => (
                <div key={item?.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <Icon name="Clock" size={16} className="text-primary mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{item?.time}</p>
                    <p className="text-sm text-muted-foreground">{item?.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {formData?.speakers?.length > 0 && (
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Speakers</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {formData?.speakers?.map((speaker) => (
                <div key={speaker?.id} className="p-3 border border-border rounded-lg">
                  <p className="font-medium text-foreground">{speaker?.name}</p>
                  <p className="text-sm text-muted-foreground">{speaker?.designation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {formData?.tags?.length > 0 && (
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Tags</p>
            <div className="flex flex-wrap gap-2">
              {formData?.tags?.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {formData?.maxAttendees && (
          <div className="flex items-center gap-2">
            <Icon name="Users" size={18} className="text-primary" />
            <p className="text-sm text-muted-foreground">
              Maximum {formData?.maxAttendees} attendees
            </p>
          </div>
        )}
      </div>
      {/* Event Speakers */}
      {formData?.speakers && Array.isArray(formData?.speakers) && formData?.speakers?.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <User className="w-5 h-5 mr-2" />
            Event Speakers
          </h3>
          <div className="space-y-4">
            {formData?.speakers?.map((speaker, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900">{speaker?.name}</h4>
                <p className="text-sm text-gray-600">{speaker?.title}</p>
                {speaker?.bio && (
                  <p className="text-sm text-gray-600 mt-2">{speaker?.bio}</p>
                )}
                {speaker?.linkedinUrl && (
                  <a
                    href={speaker?.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline mt-2 inline-block"
                  >
                    LinkedIn Profile
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Event Agenda */}
      {formData?.agenda && Array.isArray(formData?.agenda) && formData?.agenda?.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Event Agenda
          </h3>
          <div className="space-y-3">
            {formData?.agenda?.map((item, index) => (
              <div key={index} className="flex items-start space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  <span className="text-sm font-medium text-blue-600">{item?.time}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{item?.title}</h4>
                  {item?.description && (
                    <p className="text-sm text-gray-600 mt-1">{item?.description}</p>
                  )}
                  {item?.speaker && (
                    <p className="text-sm text-gray-500 mt-1">Speaker: {item?.speaker}</p>
                  )}
                  {item?.duration && (
                    <p className="text-sm text-gray-500">{item?.duration} minutes</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Publishing Options */}
      <div className="pt-6 border-t border-border space-y-4">
        <h4 className="text-lg font-semibold text-foreground">Publishing Options</h4>

        <div
          onClick={() => onChange('publishImmediately', !formData?.publishImmediately)}
          className={`flex items-start gap-3 p-4 rounded-lg transition-all cursor-pointer ${
            formData?.publishImmediately
              ? 'bg-primary/10 border-2 border-primary' :'bg-primary/5 border border-primary/20 hover:bg-primary/8'
          }`}
        >
          <div className="flex-shrink-0 mt-0.5">
            <Checkbox
              checked={formData?.publishImmediately || false}
              onChange={(checked) => onChange('publishImmediately', checked)}
              id="publish-immediately"
            />
          </div>
          <label htmlFor="publish-immediately" className="flex-1 cursor-pointer">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-foreground">Publish Immediately</p>
              {formData?.publishImmediately && (
                <Icon name="CheckCircle2" size={16} className="text-primary" />
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Make this event visible to all users right away
            </p>
          </label>
        </div>

        <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
          <Icon name="Info" size={20} className="text-primary flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground mb-1">Before Publishing</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Event will be visible in the public events listing</li>
              <li>• Users can register and receive notifications</li>
              <li>• You can edit event details anytime before it starts</li>
              <li>• Registered attendees will be notified of any changes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewPublishStep;
