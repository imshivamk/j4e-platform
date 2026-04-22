import React from 'react';
import Icon from '../../../components/AppIcon';

const ContactBusinessSection = ({ contact, showWebsite, showEmail, showPhone, showSocial }) => {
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
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Phone" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Contact Information</h2>
      </div>
      <div className="space-y-3">
        {showWebsite && contact?.website && (
          <a
            href={contact?.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-smooth group"
          >
            <Icon name="Globe" size={18} className="text-primary" />
            <span className="text-sm text-foreground group-hover:text-primary truncate">
              {contact?.website}
            </span>
          </a>
        )}
        {showEmail && contact?.email && (
          <a
            href={`mailto:${contact?.email}`}
            className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-smooth group"
          >
            <Icon name="Mail" size={18} className="text-primary" />
            <span className="text-sm text-foreground group-hover:text-primary truncate">
              {contact?.email}
            </span>
          </a>
        )}
        {showPhone && contact?.phone && (
          <a
            href={`tel:${contact?.phone}`}
            className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-smooth group"
          >
            <Icon name="Phone" size={18} className="text-primary" />
            <span className="text-sm text-foreground group-hover:text-primary">
              {contact?.phone}
            </span>
          </a>
        )}
        {showSocial && (
          <>
            {contact?.linkedin && (
              <a
                href={ensureProtocol(contact?.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-smooth group"
              >
                <Icon name="Linkedin" size={18} className="text-primary" />
                <span className="text-sm text-foreground group-hover:text-primary">LinkedIn</span>
              </a>
            )}
            {contact?.twitter && (
              <a
                href={ensureProtocol(contact?.twitter)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-smooth group"
              >
                <Icon name="Twitter" size={18} className="text-primary" />
                <span className="text-sm text-foreground group-hover:text-primary">Twitter</span>
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ContactBusinessSection;