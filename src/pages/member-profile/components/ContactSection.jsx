import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ContactSection = ({ contact, privacySettings, onTogglePrivacy, isOwnProfile }) => {
  const contactItems = [
    {
      key: 'email',
      icon: 'Mail',
      label: 'Email',
      value: contact?.email,
      visible: privacySettings?.showEmail,
      href: `mailto:${contact?.email}`
    },
    {
      key: 'phone',
      icon: 'Phone',
      label: 'Phone',
      value: contact?.phone,
      visible: privacySettings?.showPhone,
      href: `tel:${contact?.phone}`
    },
    {
      key: 'website',
      icon: 'Globe',
      label: 'Website',
      value: contact?.website,
      visible: privacySettings?.showWebsite,
      href: contact?.website
    }
  ];

  const socialItems = [
    {
      key: 'linkedin',
      icon: 'Linkedin',
      label: 'LinkedIn',
      value: contact?.linkedin,
      visible: privacySettings?.showSocial
    },
    {
      key: 'twitter',
      icon: 'Twitter',
      label: 'Twitter',
      value: contact?.twitter,
      visible: privacySettings?.showSocial
    }
  ];

  // Helper to ensure URL has protocol
  const ensureProtocol = (url) => {
    if (!url) return '';
    if (url?.startsWith('http://') || url?.startsWith('https://')) {
      return url;
    }
    return `https://${url}`;
  };

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="Contact" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Contact Information</h2>
        </div>
        {isOwnProfile && (
          <Button variant="ghost" size="sm" iconName="Settings">
            Privacy
          </Button>
        )}
      </div>
      <div className="space-y-4">
        {contactItems?.map((item) => (
          <div key={item?.key} className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Icon name={item?.icon} size={18} className="text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">{item?.label}</p>
                {item?.visible ? (
                  <a
                    href={item?.href}
                    className="text-sm text-foreground hover:text-primary transition-smooth truncate block"
                  >
                    {item?.value}
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Hidden</p>
                )}
              </div>
            </div>
            {isOwnProfile && (
              <button
                onClick={() => onTogglePrivacy(item?.key)}
                className="p-2 hover:bg-muted rounded-lg transition-smooth"
                aria-label={`Toggle ${item?.label} visibility`}
              >
                <Icon
                  name={item?.visible ? 'Eye' : 'EyeOff'}
                  size={18}
                  className={item?.visible ? 'text-success' : 'text-muted-foreground'}
                />
              </button>
            )}
          </div>
        ))}

        <div className="pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground mb-3">Social Media</p>
          <div className="flex items-center gap-2">
            {socialItems?.map((item) => (
              <React.Fragment key={item?.key}>
                {item?.visible && item?.value ? (
                  <a
                    href={ensureProtocol(item?.value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-smooth"
                    title={`Visit ${item?.label} profile`}
                  >
                    <Icon name={item?.icon} size={18} className="text-primary" />
                  </a>
                ) : item?.visible ? (
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center" title="No link provided">
                    <Icon name={item?.icon} size={18} className="text-muted-foreground opacity-50" />
                  </div>
                ) : null}
              </React.Fragment>
            ))}
            {isOwnProfile && (
              <button
                onClick={() => onTogglePrivacy('social')}
                className="ml-2 p-2 hover:bg-muted rounded-lg transition-smooth"
                aria-label="Toggle social media visibility"
              >
                <Icon
                  name={privacySettings?.showSocial ? 'Eye' : 'EyeOff'}
                  size={18}
                  className={privacySettings?.showSocial ? 'text-success' : 'text-muted-foreground'}
                />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactSection;