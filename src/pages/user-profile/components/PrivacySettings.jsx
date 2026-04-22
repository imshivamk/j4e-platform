import React from 'react';
import Icon from '../../../components/AppIcon';
import Checkbox from '../../../components/ui/Checkbox';

const PrivacySettings = ({ settings, onToggle, userData }) => {
  const privacyOptions = [
    {
      id: 'showEmail',
      label: 'Email Address',
      description: 'Allow other members to see your email address',
      icon: 'Mail',
      value: userData?.email
    },
    {
      id: 'showPhone',
      label: 'Phone Number',
      description: 'Display your phone number on your profile',
      icon: 'Phone',
      value: userData?.phone
    },
    {
      id: 'showBusinessDetails',
      label: 'Business Details',
      description: 'Show company information and business metrics',
      icon: 'Briefcase',
      value: `${userData?.company} - ${userData?.industry}`
    },
    {
      id: 'showSocialLinks',
      label: 'Social Links',
      description: 'Display your social media profiles and website',
      icon: 'Link',
      value: 'LinkedIn, Twitter, Website'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Privacy Controls</h3>
        <p className="text-sm text-muted-foreground">
          Manage what information is visible to other members on your profile.
        </p>
      </div>

      <div className="space-y-4">
        {privacyOptions?.map((option) => (
          <div key={option?.id} className="bg-muted rounded-lg p-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon name={option?.icon} size={20} className="text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-foreground">{option?.label}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{option?.description}</p>
                  </div>
                  <Checkbox
                    checked={settings?.[option?.id]}
                    onChange={() => onToggle(option?.id)}
                  />
                </div>
                {settings?.[option?.id] && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2">
                      <Icon name="Eye" size={14} className="text-success" />
                      <span className="text-sm text-muted-foreground">Visible: {option?.value}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Icon name="Info" size={20} className="text-primary flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-foreground mb-1">Privacy Note</h4>
            <p className="text-sm text-muted-foreground">
              Your privacy settings help control what information is shared with other members. 
              Some basic information like your name and profile picture will always be visible to maintain platform functionality.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacySettings;