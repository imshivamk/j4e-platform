import React from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';

const SpeakersSection = ({ speakers }) => {
  if (!speakers || speakers?.length === 0) return null;

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-6">
        <Icon name="Mic2" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Featured Speakers</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {speakers?.map((speaker) => (
          <div key={speaker?.id} className="flex gap-4 p-4 bg-muted/50 rounded-lg border border-border hover:border-primary transition-smooth">
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-muted">
                <Image
                  src={speaker?.image}
                  alt={speaker?.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-foreground mb-1">
                {speaker?.name}
              </h3>
              <p className="text-sm text-primary mb-1">
                {speaker?.role}
              </p>
              <p className="text-xs text-muted-foreground mb-2">
                {speaker?.company}
              </p>
              <p className="text-xs text-foreground leading-relaxed">
                {speaker?.bio}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpeakersSection;